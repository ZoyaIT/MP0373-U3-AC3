<?php
session_start();
header('Content-Type: application/json');

$conn = new mysqli("localhost", "root", "", "books_db");
if ($conn->connect_error) {
    echo json_encode(["success" => false, "message" => "Error de connexió"]);
    exit;
}

$data = json_decode(file_get_contents("php://input"));
$username = $conn->real_escape_string($data->username);
$password = $data->password;

$result = $conn->query("SELECT id, username, password FROM users WHERE username = '$username'");

if ($result->num_rows === 1) {
    $user = $result->fetch_assoc();
    if (password_verify($password, $user['password'])) {
        $_SESSION['user_id'] = $user['id'];
        $_SESSION['username'] = $user['username'];
        echo json_encode([
            "success" => true,
            "user_id" => $user['id'],
            "username" => $user['username']
        ]);
    } else {
        echo json_encode(["success" => false, "message" => "Contrasenya incorrecta"]);
    }
} else {
    echo json_encode(["success" => false, "message" => "Usuari no trobat"]);
}
?>