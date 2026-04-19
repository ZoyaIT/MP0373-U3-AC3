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
$id = $conn->real_escape_string($data->id);
$title = $conn->real_escape_string($data->title);
$author = $conn->real_escape_string($data->author);
$year = $conn->real_escape_string($data->year);

// Comprovar que el llibre és teu
$check = $conn->query("SELECT user_id FROM books WHERE id = '$id'");
$book = $check->fetch_assoc();

if ($book['user_id'] != $_SESSION['user_id']) {
    echo json_encode(["status" => "ko"]);
    exit;
}

$sql = "UPDATE books SET title='$title', author='$author', year='$year' WHERE id='$id'";
$result = $conn->query($sql);

echo json_encode(["status" => $result ? "ok" : "ko"]);
?>