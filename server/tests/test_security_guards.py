import unittest

from app.core.config import Settings
from app.services.url_safety import UnsafeUrlError, validate_external_endpoint


class RuntimeSecurityTests(unittest.TestCase):
    def test_local_sqlite_allows_development_defaults(self) -> None:
        settings = Settings(
            database_url="sqlite:///./youzi.db",
            allowed_origins="http://127.0.0.1:4177",
        )

        self.assertFalse(settings.is_production_like)
        settings.validate_runtime_security()

    def test_public_origin_requires_real_secret_and_admin_password(self) -> None:
        settings = Settings(
            database_url="mysql+pymysql://youzi:pass@db/youzi",
            allowed_origins="https://cc.tutuaiyouzi.dpdns.org",
            secret_key="dev-change-me",
            admin_password="123456",
        )

        self.assertTrue(settings.is_production_like)
        with self.assertRaises(RuntimeError):
            settings.validate_runtime_security()


class EndpointSafetyTests(unittest.TestCase):
    def test_rejects_demo_endpoint(self) -> None:
        with self.assertRaises(UnsafeUrlError):
            validate_external_endpoint("https://api.example.com/v1", production_like=True)

    def test_rejects_localhost_in_production(self) -> None:
        with self.assertRaises(UnsafeUrlError):
            validate_external_endpoint("http://127.0.0.1:8000/v1", production_like=True)

    def test_accepts_https_provider_endpoint(self) -> None:
        endpoint = validate_external_endpoint("https://api.openai.com/v1", production_like=True)

        self.assertEqual(endpoint, "https://api.openai.com/v1")


if __name__ == "__main__":
    unittest.main()
