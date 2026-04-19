<?php
session_start();
header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) {
    echo json_encode(["status" => "ko"]);
    exit;
}

$conn = new mysqli("localhost", "root", "", "books_db");
if ($conn->connect_error) die("Error connexió");

$data = json_decode(file_get_contents("php://input"));
$user_id = $conn->real_escape_string($data->user_id);
$title = $conn->real_escape_string($data->title);
$author = $conn->real_escape_string($data->author);
$year = $conn->real_escape_string($data->year);

// Verificar que és el teu propi usuari
if ($user_id != $_SESSION['user_id']) {
    echo json_encode(["status" => "ko"]);
    exit;
}

$sql = "INSERT INTO books (user_id, title, author, year) VALUES ('$user_id', '$title', '$author', '$year')";
$result = $conn->query($sql);

echo json_encode(["status" => $result ? "ok" : "ko"]);
?>
