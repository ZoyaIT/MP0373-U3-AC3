<?php
header('Content-Type: application/json');

$conn = new mysqli("localhost", "root", "", "books_db");
if ($conn->connect_error) {
    echo json_encode(["success" => false, "message" => "Error de connexió"]);
    exit;
}

$data = json_decode(file_get_contents("php://input"));
$username = $conn->real_escape_string($data->username);
$password = $data->password;

// Comprovar si l'usuari ja existeix
$result = $conn->query("SELECT id FROM users WHERE username = '$username'");
if ($result->num_rows > 0) {
    echo json_encode(["success" => false, "message" => "Aquest usuari ja existeix"]);
    exit;
}

// Guardar usuari (contrasenya xifrada)
$hashedPassword = password_hash($password, PASSWORD_DEFAULT);
$sql = "INSERT INTO users (username, password) VALUES ('$username', '$hashedPassword')";

if ($conn->query($sql)) {
    echo json_encode(["success" => true]);
} else {
    echo json_encode(["success" => false, "message" => "Error al guardar"]);
}
?>