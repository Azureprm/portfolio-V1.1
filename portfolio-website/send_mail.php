<?php
/**
 * Developer OS - PHP Contact Form Mailer
 * Handles AJAX POST requests, formats custom HTML emails, and allows infinite testing submissions.
 */

// Enable cross-origin resource sharing (CORS) for external frontends
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

// Handle CORS preflight options check
if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(200);
    exit();
}

// Enforce POST method only
if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    echo json_encode(["status" => "error", "message" => "Method not allowed. Only POST is accepted."]);
    exit();
}

// Retrieve form values
$email = filter_input(INPUT_POST, 'email', FILTER_VALIDATE_EMAIL);
$subject = filter_input(INPUT_POST, 'subject', FILTER_SANITIZE_SPECIAL_CHARS);
$message = filter_input(INPUT_POST, 'message', FILTER_SANITIZE_SPECIAL_CHARS);

// Fallback parsing for raw JSON payloads
if (!$email || !$message) {
    $json = json_decode(file_get_contents("php://input"), true);
    if ($json) {
        $email = filter_var($json['email'] ?? '', FILTER_VALIDATE_EMAIL);
        $subject = filter_var($json['subject'] ?? '', FILTER_SANITIZE_SPECIAL_CHARS);
        $message = filter_var($json['message'] ?? '', FILTER_SANITIZE_SPECIAL_CHARS);
    }
}

// Validate fields
if (!$email) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "Invalid email address."]);
    exit();
}

if (!$message) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "Message content is required."]);
    exit();
}

$to = "procyonproc@gmail.com";
$email_subject = $subject ? $subject : "Inquiry from Developer Portfolio";

// Prepare a premium, styled HTML email template
$email_body = "
<html>
<head>
  <title>" . htmlspecialchars($email_subject) . "</title>
</head>
<body style='font-family: Arial, sans-serif; background-color: #f4f5f8; padding: 20px; color: #333;'>
  <div style='max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.1); padding: 30px; border-top: 4px solid #9D4EDD;'>
    <h2 style='color: #9D4EDD; margin-top: 0;'>✉ New Portfolio Message</h2>
    <p style='font-size: 14px; line-height: 1.6;'>You received a new message from your developer portfolio site.</p>
    <hr style='border: none; border-top: 1px solid #eee; margin: 20px 0;'>
    <table style='width: 100%; font-size: 14px; line-height: 1.6;'>
      <tr>
        <td style='width: 100px; font-weight: bold; color: #666;'>From:</td>
        <td><a href='mailto:" . htmlspecialchars($email) . "' style='color: #00F5D4; text-decoration: none; font-weight: bold;'>" . htmlspecialchars($email) . "</a></td>
      </tr>
      <tr>
        <td style='font-weight: bold; color: #666;'>Subject:</td>
        <td>" . htmlspecialchars($email_subject) . "</td>
      </tr>
    </table>
    <hr style='border: none; border-top: 1px solid #eee; margin: 20px 0;'>
    <div style='background-color: #f9f9fb; border-radius: 6px; padding: 15px; border-left: 3px solid #00F5D4; font-size: 15px; line-height: 1.7; white-space: pre-wrap;'>" . htmlspecialchars($message) . "</div>
    <hr style='border: none; border-top: 1px solid #eee; margin: 20px 0;'>
    <p style='font-size: 11px; color: #999; text-align: center; margin-bottom: 0;'>Sent automatically via Developer OS Core Mailer.</p>
  </div>
</body>
</html>
";

// Set proper HTML mail headers
$headers[] = 'MIME-Version: 1.0';
$headers[] = 'Content-type: text/html; charset=UTF-8';
$headers[] = 'From: Portfolio Mailer <noreply@developer-os.local>';
$headers[] = 'Reply-To: ' . $email;
$headers[] = 'X-Mailer: PHP/' . phpversion();

// Attempt delivery using native mail()
if (@mail($to, $email_subject, $email_body, implode("\r\n", $headers))) {
    echo json_encode(["status" => "success", "message" => "Message sent successfully! 🚀"]);
} else {
    // Return standard HTTP 500 server error code in production if mail delivery fails
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Mail server failed to send the message. Please ensure your hosting provider's mail service is active."]);
}
?>
