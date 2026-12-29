# Direction Lock

Direction Lock is a small 2D arcade puzzle game made with plain HTML, CSS, JavaScript, and the HTML5 canvas. Guide the player from the start cell to the glowing goal while navigating walls and, in Level 2, moving hazards.

## Rules

- Each accepted move moves the player one grid cell.
- After a successful move, that direction is locked for the next move. You cannot move in the same direction twice in a row.
- Arrow keys and WASD keys for the same direction share the lock.
- Moves blocked by a wall or the edge of the grid do not change the lock or count as a move.
- Reach the goal before the countdown reaches zero. Reaching it completes the level and stops the timer and movement.
- In Level 2, touching a hazard ends the run.

## Controls

- **Keyboard:** Arrow keys or WASD.
- **Touch:** On-screen directional buttons on smaller or touch-enabled screens.
- **Restart:** Resets the current level, including the player, lock, hazards, timer, and current score.
- **Mute:** Toggles the synthesized move, blocked-move, win, and lose sounds.

## How to play

1. Select **Start Game** and advance through the three tutorial steps.
2. Review the level briefing and select its start button. The timer starts with the level.
3. Use different directions on successive successful moves to navigate to the goal.
4. If you run out of time or touch a Level 2 hazard, choose **Retry** to restart that level.
5. After completing Level 1, select **Next Level**, then **Start Level 2** to continue.

## Levels

| Level | Difficulty | Time | Layout and hazards |
| --- | --- | ---: | --- |
| 1 | Easy | 60 seconds | Introductory wall layout; no hazards. |
| 2 | Medium | 45 seconds | More challenging wall layout and three red hazards patrolling fixed paths. Each hazard advances along its path every 900 ms and reverses at the ends. |

Both levels use a 20-column by 15-row grid. Level 2 is loaded only after its start button is selected. Completing Level 2 shows the win screen.

## Timer and score

The timer is shown in the game HUD and starts only when a level starts. It pauses on level completion, time-up, or hazard collision. Restart and retry reset it to that level's time limit.

The current score is calculated as:

```text
max(0, seconds remaining × 100 − successful moves × 25)
```

Blocked moves do not count as successful moves. The high score is saved in browser `localStorage` when a level is completed and is kept when replaying.

## Run the game

No libraries, build step, or package installation are required. Open `index.html` in a modern web browser.

If you prefer to serve it locally, run this from the project folder:

```powershell
python -m http.server 8000
```

Then open `http://localhost:8000` in your browser.
