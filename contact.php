<?php
// Contact endpoint for the Zaytoun demo site.
// Accepts a JSON POST from the site form, stores it and mails the site owner.
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'error' => 'Method not allowed']);
    exit;
}

$raw = file_get_contents('php://input');
$data = json_decode($raw, true);
if (!is_array($data)) {
    $data = $_POST;
}

$name    = trim((string)($data['name'] ?? ''));
$phone   = trim((string)($data['phone'] ?? ''));
$email   = trim((string)($data['email'] ?? ''));
$topic   = trim((string)($data['topic'] ?? ''));
$message = trim((string)($data['message'] ?? ''));
$trap    = trim((string)($data['company'] ?? ''));

if ($trap !== '') {                       // honeypot
    echo json_encode(['ok' => true]);
    exit;
}
if ($name === '' || $phone === '' || !filter_var($email, FILTER_VALIDATE_EMAIL) || $message === '') {
    http_response_code(422);
    echo json_encode(['ok' => false, 'error' => 'Please fill in every required field.']);
    exit;
}

$name    = substr(strip_tags($name), 0, 120);
$phone   = substr(strip_tags($phone), 0, 40);
$topic   = substr(strip_tags($topic), 0, 80);
$message = substr(strip_tags($message), 0, 4000);

$line = sprintf("[%s] %s | %s | %s | %s | %s\n",
    date('c'), $name, $phone, $email, $topic, str_replace("\n", ' ', $message));
@file_put_contents(__DIR__ . '/submissions.log', $line, FILE_APPEND | LOCK_EX);

$to      = 'hello@zaytoun-demo.com';
$subject = 'Website enquiry: ' . ($topic !== '' ? $topic : 'general');
$body    = "Name: $name\nPhone: $phone\nEmail: $email\nTopic: $topic\n\n$message\n";
$headers = "From: no-reply@zaytoun-demo.com\r\nReply-To: $email\r\nContent-Type: text/plain; charset=utf-8\r\n";

@mail($to, $subject, $body, $headers);

echo json_encode(['ok' => true, 'message' => 'Thank you, we will be in touch.']);
