import unittest

from app.services.cpa_agent_team import (
    CPA_AGENT_TEAM,
    build_team_plan,
    build_team_system_prompt,
    parse_team_result,
)


class CpaAgentTeamTests(unittest.TestCase):
    def test_team_has_professional_roles_and_mandatory_rules(self) -> None:
        self.assertEqual(len(CPA_AGENT_TEAM), 7)
        self.assertEqual(CPA_AGENT_TEAM[0]["id"], "orchestrator")
        self.assertEqual(CPA_AGENT_TEAM[-1]["id"], "quality_reviewer")
        for agent in CPA_AGENT_TEAM:
            self.assertTrue(agent["name"])
            self.assertTrue(agent["responsibilities"])
            self.assertTrue(agent["mandatory_rules"])

    def test_filing_request_requires_context_sources_and_human_review(self) -> None:
        plan = build_team_plan(
            "帮青禾科技确认 7 月增值税申报并直接提交",
            {"entity_type": "一般纳税人"},
        )

        self.assertEqual(plan["intent"], "filing_workflow")
        self.assertEqual(plan["risk_level"], "high")
        self.assertTrue(plan["review_required"])
        self.assertIn("jurisdiction", plan["missing_context"])
        self.assertIn("tax_period", plan["missing_context"])
        self.assertTrue(plan["requires_authoritative_sources"])
        self.assertEqual(plan["delivery_status"], "needs_input")

    def test_general_bookkeeping_question_can_complete_without_human_review(self) -> None:
        plan = build_team_plan(
            "银行手续费通常怎么做会计分录",
            {
                "jurisdiction": "中国大陆",
                "tax_period": "2026-07",
                "entity_type": "小企业会计准则企业",
            },
        )

        self.assertEqual(plan["intent"], "general_education")
        self.assertEqual(plan["risk_level"], "low")
        self.assertFalse(plan["review_required"])
        self.assertEqual(plan["missing_context"], [])

    def test_unstructured_model_output_is_not_treated_as_reviewed_result(self) -> None:
        result = parse_team_result("直接按这个数字申报即可", build_team_plan("怎么申报增值税", {}))

        self.assertEqual(result["delivery_status"], "needs_input")
        self.assertTrue(result["review_required"])
        self.assertEqual(result["sources_used"], [])
        self.assertIn("未返回合规结构", result["review_reason"])

    def test_prompt_writes_the_professional_rules_into_every_team_run(self) -> None:
        prompt = build_team_system_prompt(build_team_plan("如何申报增值税", {}))

        self.assertIn("AI Agent，不是真人或持证 CPA", prompt)
        self.assertIn("权威来源检索", prompt)
        self.assertIn("不得编造税率、期限、法规", prompt)
        for agent in CPA_AGENT_TEAM:
            self.assertIn(agent["name"], prompt)

    def test_policy_sensitive_result_without_sources_is_blocked(self) -> None:
        plan = build_team_plan(
            "增值税申报期限是什么时候",
            {"jurisdiction": "中国大陆", "tax_period": "2026-07", "entity_type": "一般纳税人"},
        )
        result = parse_team_result(
            '{"summary":"待核对","user_answer":"草稿","sources_used":[],"confidence":0.8}',
            plan,
        )

        self.assertEqual(result["delivery_status"], "needs_source")
        self.assertTrue(result["review_required"])

    def test_model_cannot_self_approve_a_fabricated_source(self) -> None:
        plan = build_team_plan(
            "增值税申报期限是什么时候",
            {"jurisdiction": "中国大陆", "tax_period": "2026-07", "entity_type": "一般纳税人"},
        )
        raw = '{"user_answer":"草稿","sources_used":[{"id":"model-made-up","title":"某政策"}],"confidence":0.9}'

        blocked = parse_team_result(raw, plan)
        approved = parse_team_result(raw, plan, approved_source_ids={"model-made-up"})

        self.assertEqual(blocked["sources_used"], [])
        self.assertEqual(blocked["delivery_status"], "needs_source")
        self.assertEqual(approved["sources_used"][0]["id"], "model-made-up")


if __name__ == "__main__":
    unittest.main()
