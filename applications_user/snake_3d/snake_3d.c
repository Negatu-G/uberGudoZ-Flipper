#include <furi.h>
#include <gui/gui.h>
#include <gui/view_dispatcher.h>
#include <gui/view.h>
#include <input/input.h>
#include <stdlib.h>
#include <string.h>

/* ── Display constants ─────────────────────────────────────────────────── */
#define SCREEN_W 128
#define SCREEN_H 64

/* ── Grid ───────────────────────────────────────────────────────────────── */
#define GRID_W  10
#define GRID_H  10
#define GRID_Z   4  /* visible floors */

/* ── Isometric projection ───────────────────────────────────────────────── */
/*
 * Tile size in iso space.  Each grid cell maps to a diamond that is
 * TILE_W wide and TILE_H tall (half-values: 4 px wide, 2 px tall).
 */
#define TILE_W  8
#define TILE_H  4
#define FLOOR_H 6  /* vertical pixel gap between floors */

/* Origin of the iso grid on screen (top-left of the top floor) */
#define ISO_OX  64
#define ISO_OY  10

/* ── Game parameters ────────────────────────────────────────────────────── */
#define SNAKE_MAX_LEN (GRID_W * GRID_H * GRID_Z)
#define INITIAL_LEN   3
#define TICK_MS       300

/* ── Types ──────────────────────────────────────────────────────────────── */
typedef struct {
    int8_t x, y, z;
} Vec3;

typedef enum {
    DirRight,
    DirLeft,
    DirUp,
    DirDown,
    DirFloorUp,
    DirFloorDown,
} Direction;

typedef enum {
    StatePlay,
    StateDead,
    StatePause,
} GameState;

typedef struct {
    /* Snake */
    Vec3 body[SNAKE_MAX_LEN];
    uint16_t len;
    Direction dir;
    Direction next_dir;

    /* Food */
    Vec3 food;

    /* Score */
    uint32_t score;

    /* State */
    GameState state;
    uint32_t tick;
} Snake3DModel;

typedef struct {
    View* view;
    ViewDispatcher* view_dispatcher;
    FuriTimer* timer;
    FuriMessageQueue* event_queue;
} Snake3DApp;

/* ── Iso projection ─────────────────────────────────────────────────────── */
static void iso_project(int8_t gx, int8_t gy, int8_t gz, int16_t* sx, int16_t* sy) {
    /* Standard isometric: x goes right-down, y goes left-down, z goes up */
    *sx = ISO_OX + (gx - gy) * (TILE_W / 2);
    *sy = ISO_OY + (gx + gy) * (TILE_H / 2) - gz * FLOOR_H;
}

/* ── Draw a filled iso tile (top face only, thin parallelogram) ─────────── */
static void draw_iso_tile(Canvas* canvas, int8_t gx, int8_t gy, int8_t gz, bool filled) {
    int16_t cx, cy;
    iso_project(gx, gy, gz, &cx, &cy);

    /*
     * Diamond corners:
     *   top    (cx,        cy - TILE_H/2)
     *   right  (cx + TW/2, cy)
     *   bottom (cx,        cy + TILE_H/2)
     *   left   (cx - TW/2, cy)
     */
    int16_t tx = cx,           ty = cy - TILE_H / 2;
    int16_t rx = cx + TILE_W / 2, ry = cy;
    int16_t bx = cx,           by = cy + TILE_H / 2;
    int16_t lx = cx - TILE_W / 2, ly = cy;

    if(filled) {
        /* Fill by drawing horizontal scanlines inside the diamond */
        for(int16_t row = ty; row <= by; row++) {
            /* fraction along the diamond height */
            int16_t half = TILE_H / 2;
            int16_t dy = row - ty; /* 0 .. TILE_H */
            int16_t xspan;
            if(dy <= half) {
                xspan = (TILE_W / 2) * dy / half;
            } else {
                xspan = (TILE_W / 2) * (TILE_H - dy) / half;
            }
            canvas_draw_line(canvas, cx - xspan, row, cx + xspan, row);
        }
    }

    /* Outline */
    canvas_draw_line(canvas, tx, ty, rx, ry);
    canvas_draw_line(canvas, rx, ry, bx, by);
    canvas_draw_line(canvas, bx, by, lx, ly);
    canvas_draw_line(canvas, lx, ly, tx, ty);
}

/* ── Draw a cube (top + left + right faces) ─────────────────────────────── */
static void draw_iso_cube(Canvas* canvas, int8_t gx, int8_t gy, int8_t gz) {
    int16_t cx, cy;
    iso_project(gx, gy, gz, &cx, &cy);

    int16_t tw2 = TILE_W / 2;
    int16_t th2 = TILE_H / 2;

    /* Top face corners */
    int16_t top_t_x = cx,       top_t_y = cy - th2;
    int16_t top_r_x = cx + tw2, top_r_y = cy;
    int16_t top_b_x = cx,       top_b_y = cy + th2;
    int16_t top_l_x = cx - tw2, top_l_y = cy;

    /* Bottom face (drop by FLOOR_H) */
    int16_t bot_r_x = cx + tw2, bot_r_y = cy + FLOOR_H;
    int16_t bot_b_x = cx,       bot_b_y = cy + th2 + FLOOR_H;
    int16_t bot_l_x = cx - tw2, bot_l_y = cy + FLOOR_H;

    /* Fill top face */
    for(int16_t row = top_t_y; row <= top_b_y; row++) {
        int16_t dy = row - top_t_y;
        int16_t xspan;
        if(dy <= th2) {
            xspan = tw2 * dy / (th2 > 0 ? th2 : 1);
        } else {
            xspan = tw2 * (TILE_H - dy) / (th2 > 0 ? th2 : 1);
        }
        canvas_draw_line(canvas, cx - xspan, row, cx + xspan, row);
    }

    /* Fill left face (lighter — draw every other column) */
    for(int16_t row = top_l_y; row <= bot_l_y; row++) {
        int16_t t = row - top_l_y;
        int16_t total = bot_l_y - top_l_y;
        if(total == 0) continue;
        int16_t x_left = top_l_x + tw2 * t / total;
        int16_t x_right = cx;
        /* sparse fill */
        for(int16_t px = x_left; px <= x_right; px += 2) {
            canvas_draw_pixel(canvas, px, row);
        }
    }

    /* Fill right face (sparse fill) */
    for(int16_t row = top_r_y; row <= bot_r_y; row++) {
        int16_t t = row - top_r_y;
        int16_t total = bot_r_y - top_r_y;
        if(total == 0) continue;
        int16_t x_left = cx;
        int16_t x_right = top_r_x - tw2 * t / total;
        for(int16_t px = x_left; px <= x_right; px += 2) {
            canvas_draw_pixel(canvas, px, row);
        }
    }

    /* Outline: top face */
    canvas_draw_line(canvas, top_t_x, top_t_y, top_r_x, top_r_y);
    canvas_draw_line(canvas, top_r_x, top_r_y, top_b_x, top_b_y);
    canvas_draw_line(canvas, top_b_x, top_b_y, top_l_x, top_l_y);
    canvas_draw_line(canvas, top_l_x, top_l_y, top_t_x, top_t_y);

    /* Vertical edges */
    canvas_draw_line(canvas, top_r_x, top_r_y, bot_r_x, bot_r_y);
    canvas_draw_line(canvas, top_b_x, top_b_y, bot_b_x, bot_b_y);
    canvas_draw_line(canvas, top_l_x, top_l_y, bot_l_x, bot_l_y);

    /* Bottom visible edges */
    canvas_draw_line(canvas, bot_r_x, bot_r_y, bot_b_x, bot_b_y);
    canvas_draw_line(canvas, bot_b_x, bot_b_y, bot_l_x, bot_l_y);
}

/* ── Draw the grid floor (hollow tiles) ─────────────────────────────────── */
static void draw_grid(Canvas* canvas, int8_t gz) {
    canvas_set_color(canvas, ColorBlack);
    for(int8_t x = 0; x < GRID_W; x++) {
        for(int8_t y = 0; y < GRID_H; y++) {
            draw_iso_tile(canvas, x, y, gz, false);
        }
    }
}

/* ── Place food (not on snake) ──────────────────────────────────────────── */
static void place_food(Snake3DModel* m) {
    Vec3 candidate;
    bool ok;
    do {
        candidate.x = rand() % GRID_W;
        candidate.y = rand() % GRID_H;
        candidate.z = rand() % GRID_Z;
        ok = true;
        for(uint16_t i = 0; i < m->len; i++) {
            if(m->body[i].x == candidate.x && m->body[i].y == candidate.y &&
               m->body[i].z == candidate.z) {
                ok = false;
                break;
            }
        }
    } while(!ok);
    m->food = candidate;
}

/* ── Move vector for direction ──────────────────────────────────────────── */
static Vec3 dir_delta(Direction d) {
    Vec3 v = {0, 0, 0};
    switch(d) {
    case DirRight:     v.x =  1; break;
    case DirLeft:      v.x = -1; break;
    case DirUp:        v.y = -1; break;
    case DirDown:      v.y =  1; break;
    case DirFloorUp:   v.z =  1; break;
    case DirFloorDown: v.z = -1; break;
    }
    return v;
}

/* ── Game init ──────────────────────────────────────────────────────────── */
static void game_init(Snake3DModel* m) {
    memset(m, 0, sizeof(*m));
    m->len = INITIAL_LEN;
    m->dir = DirRight;
    m->next_dir = DirRight;
    m->state = StatePlay;
    m->score = 0;
    /* Starting positions */
    for(int i = 0; i < INITIAL_LEN; i++) {
        m->body[i].x = INITIAL_LEN - 1 - i;
        m->body[i].y = GRID_H / 2;
        m->body[i].z = 0;
    }
    place_food(m);
}

/* ── Advance one tick ───────────────────────────────────────────────────── */
static void game_tick(Snake3DModel* m) {
    if(m->state != StatePlay) return;

    m->dir = m->next_dir;
    Vec3 delta = dir_delta(m->dir);
    Vec3 head = {
        m->body[0].x + delta.x,
        m->body[0].y + delta.y,
        m->body[0].z + delta.z,
    };

    /* Wall collision */
    if(head.x < 0 || head.x >= GRID_W || head.y < 0 || head.y >= GRID_H ||
       head.z < 0 || head.z >= GRID_Z) {
        m->state = StateDead;
        return;
    }

    /* Self collision (skip tail — it will move away) */
    for(uint16_t i = 0; i < m->len - 1; i++) {
        if(m->body[i].x == head.x && m->body[i].y == head.y &&
           m->body[i].z == head.z) {
            m->state = StateDead;
            return;
        }
    }

    /* Check food */
    bool ate = (head.x == m->food.x && head.y == m->food.y && head.z == m->food.z);

    /* Shift body */
    if(!ate) {
        memmove(&m->body[1], &m->body[0], (m->len - 1) * sizeof(Vec3));
    } else {
        if(m->len < SNAKE_MAX_LEN) m->len++;
        memmove(&m->body[1], &m->body[0], (m->len - 1) * sizeof(Vec3));
        m->score += 10;
        place_food(m);
    }
    m->body[0] = head;
    m->tick++;
}

/* ── Draw callback ──────────────────────────────────────────────────────── */
static void snake_3d_draw(Canvas* canvas, void* ctx) {
    Snake3DModel* m = ctx;
    canvas_clear(canvas);
    canvas_set_color(canvas, ColorBlack);

    if(m->state == StateDead) {
        canvas_set_font(canvas, FontPrimary);
        canvas_draw_str_aligned(canvas, 64, 20, AlignCenter, AlignTop, "GAME OVER");
        char buf[24];
        snprintf(buf, sizeof(buf), "Score: %lu", (unsigned long)m->score);
        canvas_set_font(canvas, FontSecondary);
        canvas_draw_str_aligned(canvas, 64, 36, AlignCenter, AlignTop, buf);
        canvas_draw_str_aligned(canvas, 64, 50, AlignCenter, AlignTop, "OK to restart");
        return;
    }

    if(m->state == StatePause) {
        canvas_set_font(canvas, FontPrimary);
        canvas_draw_str_aligned(canvas, 64, 24, AlignCenter, AlignTop, "PAUSED");
        canvas_set_font(canvas, FontSecondary);
        canvas_draw_str_aligned(canvas, 64, 40, AlignCenter, AlignTop, "OK to resume");
        return;
    }

    /* Draw grid for the floor that the snake head is on */
    int8_t floor_z = m->body[0].z;
    draw_grid(canvas, floor_z);

    /* Draw floor indicator dots on right edge */
    for(int8_t z = 0; z < GRID_Z; z++) {
        int16_t dot_y = SCREEN_H - 4 - z * 5;
        if(z == floor_z) {
            canvas_draw_disc(canvas, 124, dot_y, 2);
        } else {
            canvas_draw_circle(canvas, 124, dot_y, 2);
        }
    }

    /* Draw snake body (tail → head so head is on top) */
    for(int16_t i = m->len - 1; i >= 0; i--) {
        Vec3 seg = m->body[i];
        if(seg.z == floor_z) {
            if(i == 0) {
                /* Head: full cube */
                draw_iso_cube(canvas, seg.x, seg.y, 0);
            } else {
                /* Body: filled tile */
                draw_iso_tile(canvas, seg.x, seg.y, 0, true);
            }
        }
    }

    /* Draw food */
    if(m->food.z == floor_z) {
        int16_t fx, fy;
        iso_project(m->food.x, m->food.y, 0, &fx, &fy);
        /* Blinking food: show on even ticks */
        if(m->tick % 2 == 0) {
            canvas_draw_circle(canvas, fx, fy, 3);
            canvas_draw_line(canvas, fx, fy - 3, fx, fy - 5);
        } else {
            canvas_draw_disc(canvas, fx, fy, 2);
        }
    } else {
        /* Show food floor with small marker */
        char floor_char[3];
        snprintf(floor_char, sizeof(floor_char), "F%d", m->food.z);
        canvas_set_font(canvas, FontSecondary);
        canvas_draw_str(canvas, 2, SCREEN_H - 2, floor_char);
    }

    /* Score */
    char score_buf[16];
    snprintf(score_buf, sizeof(score_buf), "%lu", (unsigned long)m->score);
    canvas_set_font(canvas, FontSecondary);
    canvas_draw_str(canvas, 2, 10, score_buf);
}

/* ── Input callback ─────────────────────────────────────────────────────── */
static void snake_3d_input(InputEvent* event, void* ctx) {
    Snake3DApp* app = ctx;
    furi_message_queue_put(app->event_queue, event, 0);
}

/* ── Timer callback (game tick) ─────────────────────────────────────────── */
static void snake_3d_timer(void* ctx) {
    Snake3DApp* app = ctx;
    /* Send a synthetic "tick" via queue using a sentinel key value */
    InputEvent tick_event = {.key = InputKeyMAX, .type = InputTypePress, .sequence = 0};
    furi_message_queue_put(app->event_queue, &tick_event, 0);
}

/* ── Entry point ────────────────────────────────────────────────────────── */
int32_t snake_3d_app(void* p) {
    UNUSED(p);

    Snake3DApp* app = malloc(sizeof(Snake3DApp));
    app->event_queue = furi_message_queue_alloc(8, sizeof(InputEvent));

    /* Allocate view */
    app->view = view_alloc();
    view_allocate_model(app->view, ViewModelTypeLocking, sizeof(Snake3DModel));
    view_set_draw_callback(app->view, snake_3d_draw);
    view_set_input_callback(app->view, snake_3d_input);
    view_set_context(app->view, app);

    /* Init game model */
    with_view_model(
        app->view,
        Snake3DModel * m,
        { game_init(m); },
        true);

    /* ViewDispatcher */
    app->view_dispatcher = view_dispatcher_alloc();
    view_dispatcher_enable_queue(app->view_dispatcher);
    view_dispatcher_add_view(app->view_dispatcher, 0, app->view);
    view_dispatcher_switch_to_view(app->view_dispatcher, 0);

    Gui* gui = furi_record_open(RECORD_GUI);
    view_dispatcher_attach_to_gui(app->view_dispatcher, gui, ViewDispatcherTypeFullscreen);

    /* Timer */
    app->timer = furi_timer_alloc(snake_3d_timer, FuriTimerTypePeriodic, app);
    furi_timer_start(app->timer, furi_ms_to_ticks(TICK_MS));

    /* Main event loop */
    InputEvent event;
    bool running = true;
    while(running) {
        if(furi_message_queue_get(app->event_queue, &event, 100) != FuriStatusOk) {
            continue;
        }

        /* Sentinel = timer tick */
        if(event.key == InputKeyMAX) {
            with_view_model(
                app->view,
                Snake3DModel * m,
                { game_tick(m); },
                true);
            continue;
        }

        if(event.type != InputTypePress && event.type != InputTypeRepeat) continue;

        bool need_update = true;
        with_view_model(
            app->view,
            Snake3DModel * m,
            {
                if(m->state == StateDead) {
                    if(event.key == InputKeyOk) game_init(m);
                    else if(event.key == InputKeyBack) running = false;
                } else if(m->state == StatePause) {
                    if(event.key == InputKeyOk) m->state = StatePlay;
                    else if(event.key == InputKeyBack) running = false;
                } else {
                    /* Play state */
                    switch(event.key) {
                    case InputKeyRight: m->next_dir = DirRight; break;
                    case InputKeyLeft:  m->next_dir = DirLeft;  break;
                    case InputKeyUp:    m->next_dir = DirUp;    break;
                    case InputKeyDown:  m->next_dir = DirDown;  break;
                    case InputKeyOk:
                        /* OK cycles floors: up first, then down */
                        if(m->dir != DirFloorUp && m->dir != DirFloorDown)
                            m->next_dir = DirFloorUp;
                        break;
                    case InputKeyBack:
                        m->state = StatePause;
                        break;
                    default:
                        need_update = false;
                        break;
                    }
                }
            },
            need_update);
    }

    /* Cleanup */
    furi_timer_stop(app->timer);
    furi_timer_free(app->timer);

    view_dispatcher_remove_view(app->view_dispatcher, 0);
    view_dispatcher_free(app->view_dispatcher);
    view_free(app->view);

    furi_record_close(RECORD_GUI);
    furi_message_queue_free(app->event_queue);
    free(app);

    return 0;
}
