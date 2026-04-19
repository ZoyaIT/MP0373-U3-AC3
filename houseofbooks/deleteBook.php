<?php
session_start();
header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) {
    echo json_encode(["status" => "ko"]);
    exit;
}

$conn = new mysqli("localhost", "root", "", "books_db");
if ($conn->connect_error) die("Error connexió");

$id = $conn->real_escape_string($_POST["id"]);

// Comprovar que el llibre és teu
$check = $conn->query("SELECT user_id FROM books WHERE id = '$id'");
$book = $check->fetch_assoc();

if ($book['user_id'] != $_SESSION['user_id']) {
    echo json_encode(["status" => "ko"]);
    exit;
}

$sql = "DELETE FROM books WHERE id='$id'";
$result = $conn->query($sql);

echo json_encode(["status" => $result ? "ok" : "ko"]);
?>