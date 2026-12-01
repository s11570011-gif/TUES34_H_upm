from flask import Flask, jsonify, render_template, request
from game.engine import GameEngine

app = Flask(__name__)
game = GameEngine()


@app.get("/")
def index():
    return render_template("index.html")


@app.get("/api/state")
def get_state():
    return jsonify(game.get_public_state())


@app.post("/api/guess")
def submit_guess():
    data = request.get_json(silent=True) or {}
    try:
        guess = int(data.get("guess"))
    except (TypeError, ValueError):
        return jsonify({"ok": False, "error": "請輸入有效的整數。"}), 400
    result, status = game.guess(guess)
    return jsonify(result), status


@app.post("/api/reset")
def reset_game():
    game.reset()
    return jsonify({"ok": True, "state": game.get_public_state()})


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
