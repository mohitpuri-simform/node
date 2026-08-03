export interface SendVerificationEmailJobData {
  to: string;
  otp: number;
  ttlMinutes: number;
}
