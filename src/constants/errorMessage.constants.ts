export const ErrorMessage = {
  Common: {
    UnauthorizedAccessDenied: "Unauthorized Access Denied",
    ValidationFailed: "Validation failed",
    TooManyRequests: "Too many requests, please try again later.",
  },
  FileHandler: {
    NoFileUploaded: "No File Uploaded",
  },
  Auth: {
    UserAlreadyExists: "A user with this email or username already exists",
    SessionNotFound: "Session not found",
    InvalidSessionId: "Invalid session id",
    UserNotFound: "User not found",
    NoFieldsToUpdate: "No fields provided to update",
    UsernameTaken: "Username is already taken",
  },
  Events: {
    EventNotFound: "Event not found",
    InvalidEventId: "Invalid event id",
    NoFieldsToUpdate: "No fields provided to update",
  },
  UserVerification: {
    MailSendFailed: "Error in sending mail",
    OtpNotFound: "OTP not found",
    OtpMismatch: "OTP doesn't match",
  },
  Playback: {
    DeviceNotFound: "Device not found",
    InvalidPayload: "Invalid payload",
  },
};
