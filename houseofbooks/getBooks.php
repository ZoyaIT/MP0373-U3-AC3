<?php
session_start();
header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) {
    echo json_encode([]);
    exit;
}

$conn = new mysqli("localhost", "root", "", "books_db");
if ($conn->connect_error) die("Error connexió");

$user_id = $conn->real_escape_string($_GET['user_id']);

// Assegurar que només veus els teus llibres
if ($user_id != $_SESSION['user_id']) {
    echo json_encode([]);
    exit;
}

$result = $conn->query("SELECT * FROM books WHERE user_id = '$user_id' ORDER BY id DESC");
$books = $result->fetch_all(MYSQLI_ASSOC);
echo json_encode($books);
?>