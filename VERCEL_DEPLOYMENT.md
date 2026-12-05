# Legacy deployment notice

This project is superseded by [the current portfolio](https://arhamaqeel.vercel.app/).

Do not redeploy the historical CMS without a complete dependency, authentication, authorization, CSRF, input validation and database review. The fallback admin password is removed; admin login requires a unique high-entropy ADMIN_PASSWORD and a strong SESSION_SECRET. Rotate previously deployed credentials, invalidate sessions and review access logs. No production environment has been reconfigured by this change.
