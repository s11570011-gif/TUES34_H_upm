import unittest
from unittest.mock import patch
try:
    from app import app, game
    HAS_FLASK = True
except ModuleNotFoundError:
    app = game = None
    HAS_FLASK = False
from game.engine import GameEngine


class FixedRandom:
    def __init__(self, values): self.values = iter(values)
    def randint(self, a, b): return next(self.values)


class EngineTests(unittest.TestCase):
    def test_movement_thresholds(self):
        self.assertEqual([GameEngine.calculate_steps(x) for x in [0, 1, 5, 6, 10, 11, 20, 21, 35, 36]], [5, 4, 4, 3, 3, 2, 2, 1, 1, 0])

    def test_hint_range_turn_and_correct_reset(self):
        engine = GameEngine(rng=FixedRandom([50, 60]))
        result, status = engine.guess(40)
        self.assertEqual(status, 200)
        self.assertEqual(result['result']['hint'], '密碼比你猜的數字大！')
        self.assertEqual(engine.lower, 41)
        self.assertEqual(engine.current_player, 1)
        result, status = engine.guess(50)
        self.assertEqual(status, 200)
        self.assertEqual(result['result']['steps'], 5)
        self.assertEqual(engine.password, 60)
        self.assertEqual((engine.lower, engine.upper), (1, 100))
        self.assertEqual(engine.current_player, 0)

    def test_invalid_guess_does_not_advance(self):
        engine = GameEngine(rng=FixedRandom([50]))
        result, status = engine.guess(101)
        self.assertEqual(status, 400)
        self.assertEqual(engine.current_player, 0)
        self.assertEqual(engine.turn_count, 0)

    def test_win_and_game_locked(self):
        engine = GameEngine(rng=FixedRandom([50]))
        engine.players[0]['position'] = 26
        result, status = engine.guess(50)
        self.assertEqual(status, 200)
        self.assertTrue(engine.finished)
        self.assertEqual(engine.winner, '玩家 1')
        result, status = engine.guess(50)
        self.assertEqual(status, 409)


@unittest.skipUnless(HAS_FLASK, "Flask is not installed in this test environment")
class ApiTests(unittest.TestCase):
    def setUp(self):
        self.client = app.test_client()
        game.reset()

    def test_state_does_not_expose_secret(self):
        response = self.client.get('/api/state')
        self.assertEqual(response.status_code, 200)
        self.assertNotIn('password', response.get_json())

    def test_guess_api_validation_and_reset(self):
        bad = self.client.post('/api/guess', json={'guess': 'not-a-number'})
        self.assertEqual(bad.status_code, 400)
        reset = self.client.post('/api/reset')
        self.assertEqual(reset.status_code, 200)
        self.assertEqual(reset.get_json()['state']['turn_count'], 0)


if __name__ == '__main__': unittest.main()
