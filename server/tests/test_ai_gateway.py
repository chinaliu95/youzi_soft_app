import unittest

from app.services.ai_gateway import parse_ocr_json


class ParseOcrJsonTests(unittest.TestCase):
    def test_parses_fenced_json_result(self) -> None:
        text, layout, fields, confidence = parse_ocr_json(
            """```json
{
  "text": "发票号码：123",
  "layout_markdown": "# 发票\\n发票号码：123",
  "fields": {
    "document_type": "发票",
    "invoice_no": "123",
    "notes": ["金额需要复核"]
  },
  "confidence": 0.86
}
```"""
        )

        self.assertEqual(text, "发票号码：123")
        self.assertEqual(layout, "# 发票\n发票号码：123")
        self.assertEqual(fields["document_type"], "发票")
        self.assertEqual(fields["invoice_no"], "123")
        self.assertEqual(confidence, 0.86)

    def test_keeps_unstructured_text_as_safe_fallback(self) -> None:
        text, layout, fields, confidence = parse_ocr_json("识别到一段文字")

        self.assertEqual(text, "识别到一段文字")
        self.assertEqual(layout, "识别到一段文字")
        self.assertIn("notes", fields)
        self.assertEqual(confidence, 0.55)


if __name__ == "__main__":
    unittest.main()
