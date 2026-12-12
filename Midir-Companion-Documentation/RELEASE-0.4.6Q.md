# 0.4.6q — Pizza startup and offline readiness

- Pizza starts off-center with no active boss or HP loss until the player enters the center. Initial camera viewport covers approximately 30% of arena area; zoom remains adjustable. Charge and inter-pattern lock delays are 2.5 seconds; the separate initial Taunt catch window remains one second.
- The hosted app precaches all 405 runtime paths, including all 343 runtime artwork files, before confirming offline readiness. The header indicates preparation, verified readiness, or failure/retry. Clicking the status requests persistent storage; browser approval and storage retention are not guaranteed. Cached navigation covers canonical and extensionless launch routes. Browser-installed app and portable profile storage remain unchanged.

Verification: see [VERIFICATION.md](VERIFICATION.md).
