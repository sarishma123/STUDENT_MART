<?php
require_once __DIR__ . '/../includes/header.php';

$conn->query("CREATE TABLE IF NOT EXISTS conversations (
    conversation_id INT PRIMARY KEY AUTO_INCREMENT,
    product_id INT NOT NULL,
    buyer_id INT NOT NULL,
    seller_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uq_conversation_product_buyer (product_id, buyer_id),
    INDEX idx_conversation_seller_updated (seller_id, updated_at),
    FOREIGN KEY (product_id) REFERENCES products(product_id) ON DELETE CASCADE,
    FOREIGN KEY (buyer_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (seller_id) REFERENCES users(user_id) ON DELETE CASCADE
)");

$conn->query("CREATE TABLE IF NOT EXISTS messages (
    message_id BIGINT PRIMARY KEY AUTO_INCREMENT,
    conversation_id INT NOT NULL,
    sender_id INT NOT NULL,
    body TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_messages_conversation (conversation_id, message_id),
    FOREIGN KEY (conversation_id) REFERENCES conversations(conversation_id) ON DELETE CASCADE,
    FOREIGN KEY (sender_id) REFERENCES users(user_id) ON DELETE CASCADE
)");

if (!isLoggedIn()) {
    jsonError('Authentication required', 401);
}

$userId = (int)$_SESSION['user_id'];
$method = $_SERVER['REQUEST_METHOD'];

function messagesPositiveInteger($value): int
{
    $parsed = filter_var($value, FILTER_VALIDATE_INT, [
        'options' => ['min_range' => 1],
    ]);

    return $parsed === false ? 0 : (int)$parsed;
}

if ($method === 'GET') {
    $conversationId = isset($_GET['conversation_id'])
        ? messagesPositiveInteger($_GET['conversation_id'])
        : 0;
    if (isset($_GET['conversation_id']) && $conversationId <= 0) {
        jsonError('Invalid conversation ID.', 422);
    }

    if ($conversationId > 0) {
        $stmt = $conn->prepare("SELECT c.conversation_id, c.product_id, c.buyer_id, c.seller_id,
                p.title AS product_title, p.status AS product_status,
                CASE WHEN c.buyer_id = ? THEN s.user_id ELSE b.user_id END AS other_user_id,
                CASE WHEN c.buyer_id = ? THEN s.full_name ELSE b.full_name END AS other_user_name
            FROM conversations c
            JOIN products p ON p.product_id = c.product_id
            JOIN users b ON b.user_id = c.buyer_id
            JOIN users s ON s.user_id = c.seller_id
            WHERE c.conversation_id = ? AND (c.buyer_id = ? OR c.seller_id = ?)");
        $stmt->bind_param('iiiii', $userId, $userId, $conversationId, $userId, $userId);
        $stmt->execute();
        $conversation = $stmt->get_result()->fetch_assoc();

        if (!$conversation) {
            jsonError('Conversation not found.', 404);
        }

        $messagesStmt = $conn->prepare("SELECT m.message_id, m.sender_id, u.full_name AS sender_name,
                m.body, m.created_at
            FROM messages m
            JOIN users u ON u.user_id = m.sender_id
            WHERE m.conversation_id = ?
            ORDER BY m.message_id DESC
            LIMIT 200");
        $messagesStmt->bind_param('i', $conversationId);
        $messagesStmt->execute();
        $result = $messagesStmt->get_result();
        $messages = array_reverse($result->fetch_all(MYSQLI_ASSOC));

        $conversation['conversation_id'] = (int)$conversation['conversation_id'];
        $conversation['product_id'] = (int)$conversation['product_id'];
        $conversation['other_user_id'] = (int)$conversation['other_user_id'];
        $conversation['buyer_id'] = (int)$conversation['buyer_id'];
        $conversation['seller_id'] = (int)$conversation['seller_id'];
        foreach ($messages as &$message) {
            $message['message_id'] = (int)$message['message_id'];
            $message['sender_id'] = (int)$message['sender_id'];
        }
        unset($message);

        jsonResponse(['conversation' => $conversation, 'messages' => $messages]);
    }

    $stmt = $conn->prepare("SELECT c.conversation_id, c.product_id, p.title AS product_title,
            p.status AS product_status, c.updated_at,
            CASE WHEN c.buyer_id = ? THEN s.user_id ELSE b.user_id END AS other_user_id,
            CASE WHEN c.buyer_id = ? THEN s.full_name ELSE b.full_name END AS other_user_name,
            (SELECT m.body FROM messages m
                WHERE m.conversation_id = c.conversation_id
                ORDER BY m.message_id DESC LIMIT 1) AS last_message
        FROM conversations c
        JOIN products p ON p.product_id = c.product_id
        JOIN users b ON b.user_id = c.buyer_id
        JOIN users s ON s.user_id = c.seller_id
        WHERE c.buyer_id = ? OR c.seller_id = ?
        ORDER BY c.updated_at DESC, c.conversation_id DESC");
    $stmt->bind_param('iiii', $userId, $userId, $userId, $userId);
    $stmt->execute();
    $conversations = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);

    foreach ($conversations as &$conversation) {
        $conversation['conversation_id'] = (int)$conversation['conversation_id'];
        $conversation['product_id'] = (int)$conversation['product_id'];
        $conversation['other_user_id'] = (int)$conversation['other_user_id'];
    }
    unset($conversation);

    jsonResponse(['conversations' => $conversations]);
}

if ($method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    if (!is_array($input)) {
        jsonError('Request body must be valid JSON.', 400);
    }

    if (($input['action'] ?? '') === 'start') {
        $productId = messagesPositiveInteger($input['product_id'] ?? null);
        if ($productId <= 0) {
            jsonError('Invalid product ID.', 422);
        }

        $conn->begin_transaction();
        $productStmt = $conn->prepare("SELECT user_id, status FROM products WHERE product_id = ? FOR UPDATE");
        $productStmt->bind_param('i', $productId);
        $productStmt->execute();
        $product = $productStmt->get_result()->fetch_assoc();

        if (!$product) {
            $conn->rollback();
            jsonError('Listing not found.', 404);
        }
        if ((int)$product['user_id'] === $userId) {
            $conn->rollback();
            jsonError('You cannot start a conversation with yourself.', 403);
        }
        if ($product['status'] !== 'active') {
            $conn->rollback();
            jsonError('This listing is no longer available for new conversations.', 409);
        }

        $insertStmt = $conn->prepare("INSERT INTO conversations (product_id, buyer_id, seller_id)
            VALUES (?, ?, ?)
            ON DUPLICATE KEY UPDATE conversation_id = LAST_INSERT_ID(conversation_id)");
        $sellerId = (int)$product['user_id'];
        $insertStmt->bind_param('iii', $productId, $userId, $sellerId);
        $insertStmt->execute();
        $conversationId = (int)$conn->insert_id;
        $conn->commit();

        jsonResponse(['conversation_id' => $conversationId]);
    }

    $conversationId = messagesPositiveInteger($input['conversation_id'] ?? null);
    $body = isset($input['message']) && is_string($input['message']) ? trim($input['message']) : '';
    $bodyLength = function_exists('mb_strlen') ? mb_strlen($body, 'UTF-8') : strlen($body);

    if ($conversationId <= 0 || $body === '' || $bodyLength > 2000) {
        jsonError('Enter a message of 1 to 2000 characters.', 422);
    }

    $conn->begin_transaction();
    $conversationStmt = $conn->prepare("SELECT conversation_id FROM conversations
        WHERE conversation_id = ? AND (buyer_id = ? OR seller_id = ?) FOR UPDATE");
    $conversationStmt->bind_param('iii', $conversationId, $userId, $userId);
    $conversationStmt->execute();
    if (!$conversationStmt->get_result()->fetch_assoc()) {
        $conn->rollback();
        jsonError('Conversation not found.', 404);
    }

    $insertMessage = $conn->prepare('INSERT INTO messages (conversation_id, sender_id, body) VALUES (?, ?, ?)');
    $insertMessage->bind_param('iis', $conversationId, $userId, $body);
    $insertMessage->execute();
    $messageId = (int)$conn->insert_id;

    $updateConversation = $conn->prepare('UPDATE conversations SET updated_at = CURRENT_TIMESTAMP WHERE conversation_id = ?');
    $updateConversation->bind_param('i', $conversationId);
    $updateConversation->execute();

    $messageStmt = $conn->prepare("SELECT m.message_id, m.sender_id, u.full_name AS sender_name,
            m.body, m.created_at
        FROM messages m
        JOIN users u ON u.user_id = m.sender_id
        WHERE m.message_id = ?");
    $messageStmt->bind_param('i', $messageId);
    $messageStmt->execute();
    $message = $messageStmt->get_result()->fetch_assoc();
    $conn->commit();

    $message['message_id'] = (int)$message['message_id'];
    $message['sender_id'] = (int)$message['sender_id'];
    jsonResponse(['message' => $message], 201);
}

jsonError('Method not allowed.', 405);
