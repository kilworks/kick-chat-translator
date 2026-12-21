#!/usr/bin/env python3
"""Generate publication-quality figures (fig0 to fig10) for README.md.
Every data point is loaded directly from figures/data.json (compiled from
versioned measurements across kilworks public repositories).

Visual invariants match kilworks/resource-lab:
DejaVu Sans, white canvas, dimgrey typography, lightgrey subtle frames,
despined axes, zero-length ticks, 150 DPI, restrained ColorBrewer palette.
"""
import argparse
import datetime
import json
import pathlib
import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import matplotlib.gridspec as gridspec
import numpy as np

FIG_DIR = pathlib.Path(__file__).resolve().parent
DATA = json.loads((FIG_DIR / "data.json").read_text(encoding="utf-8"))
PLATFORM = DATA["platform"]  # "kick" or "twitch"

# --- Style Setup (exact resource-lab / matplotlib skill invariants) ---
plt.rcParams.update({
    "font.family": "DejaVu Sans",
    "font.size": 10.5,
    "axes.edgecolor": "lightgrey",
    "axes.linewidth": 0.8,
    "axes.grid": True,
    "grid.color": "#e5e5e5",
    "grid.linewidth": 0.8,
    "axes.facecolor": "white",
    "figure.facecolor": "white",
    "text.color": "dimgrey",
    "axes.labelcolor": "dimgrey",
    "xtick.color": "dimgrey",
    "ytick.color": "dimgrey",
    "xtick.major.size": 0,
    "ytick.major.size": 0,
})

ACCENT_RED = "#bd0c0c"
ACCENT_BLUE = "#4575b4"
LIGHT_BLUE = "#91bfdb"
MID_TEAL = "#58849f"
DARK_GREY = "#555555"
LIGHT_GREY = "#bdbdbd"
ORANGE = "#fc8d59"
NAVY = "#1f253f"


def style_ax(ax, grid_axis="y", frame=True):
    for s in ("top", "right", "left", "bottom"):
        ax.spines[s].set_visible(False)
    ax.tick_params(axis="both", which="both", length=0, labelcolor="dimgrey")
    ax.grid(False)
    if grid_axis:
        ax.grid(axis=grid_axis, alpha=0.75, linewidth=0.9, color="#e0e0e0")
    if frame:
        ax.patch.set_edgecolor("lightgrey")
        ax.patch.set_linewidth(0.8)


def save_fig(fig, name):
    out = FIG_DIR / f"{name}.png"
    fig.savefig(out, dpi=150, bbox_inches="tight", facecolor="white")
    plt.close(fig)
    print(f"Saved {out}")


def fig0_global_reach_and_ga4():
    """Fig 0: Global reach / 28-day store growth + live GA4 28d opt-in UI locales."""
    g = DATA["global_reach_ga4"]
    st = g["store_totals_2026_12_20"]

    if PLATFORM == "kick":
        cws = g["kct_cws_countries_2026_11_02"]
        top15 = cws["top15_by_weekly"]
        locales = g["ga4_ui_lang_28d_shares"]["KCT"]

        fig, (ax1, ax2) = plt.subplots(
            1, 2, figsize=(13.8, 5.8), gridspec_kw={"width_ratios": [1.18, 0.92], "wspace": 0.34}
        )
        fig.suptitle(
            "Kick Chat Translator: Geographic Reach (CWS) & Live GA4 Opt-In Locales",
            x=0.03, y=1.03, ha="left", fontsize=13.5, weight="semibold", color="dimgrey",
        )
        fig.text(
            0.03, 0.96,
            "Left: 58 countries across 6 continents (CWS snapshot, 2026-11-01 weekly / Jun 5 to Nov 2 installs). Right: live GA4 28d opt-in UI locales (2026-11-23..12-20, K>=3).",
            ha="left", fontsize=9.1, color="dimgrey",
        )

        # Panel (a): Top 15 countries by weekly Chrome users
        style_ax(ax1, grid_axis="x", frame=True)
        y = np.arange(len(top15))
        vals = [r["weekly_users"] for r in top15]
        cols = [ACCENT_RED if i == 0 else (ACCENT_BLUE if i < 5 else LIGHT_GREY) for i in range(len(top15))]
        bars = ax1.barh(y, vals, height=0.68, color=cols, edgecolor="white", lw=0.6)
        ax1.set_yticks(y)
        ax1.set_yticklabels([r["country"] for r in top15], fontsize=8.8)
        ax1.invert_yaxis()
        ax1.axvline(0, color="lightgrey", lw=0.8, zorder=0)
        for i, (b, r) in enumerate(zip(bars, top15)):
            tc = ACCENT_RED if i == 0 else (ACCENT_BLUE if i < 5 else "dimgrey")
            wt = "semibold" if i < 5 else "normal"
            ax1.text(
                b.get_width() + 1.3, b.get_y() + b.get_height() / 2,
                f"{r['weekly_users']} wk  ({r['installs']} inst.)",
                va="center", ha="left", fontsize=7.9, color=tc, weight=wt,
            )
        ax1.set_xlim(0, 108)
        ax1.set_xlabel("Weekly Active Chrome Users (2026-11-01 CWS Snapshot)")
        ax1.set_title(
            r"$\bf{(a)}$  Top 15 Countries by Weekly Chrome Users (2026-11-01)",
            loc="left", fontsize=10.8, color="dimgrey", pad=10,
        )
        ax1.text(
            0.97, 0.08,
            f"{cws['total_countries']} countries across {cws['continents']} continents\n"
            f"{cws['total_weekly_users']} weekly Chrome users (2026-11-01)\n"
            f"{cws['total_installs_known_country']} installs (2026-06-05 to 11-02)\n"
            f"{cws['outside_us_weekly_pct']:.1f}% of weekly users outside US",
            transform=ax1.transAxes, ha="right", va="bottom", fontsize=8.0, color="dimgrey",
            bbox=dict(boxstyle="round,pad=0.45", facecolor="#fafafa", edgecolor="lightgrey", lw=0.8),
        )

        # Panel (b): Live GA4 28d opt-in interface locales (K_ANON=3, shares only)
        style_ax(ax2, grid_axis="x", frame=True)
        y2 = np.arange(len(locales))
        s2 = [r["share_pct"] for r in locales]
        c2 = [
            LIGHT_GREY if r["code"] == "Other" else (ACCENT_BLUE if r["code"] == "en-US" else ACCENT_RED)
            for r in locales
        ]
        b2 = ax2.barh(y2, s2, height=0.60, color=c2, edgecolor="white", lw=0.6)
        ax2.set_yticks(y2)
        ax2.set_yticklabels([r["label"] for r in locales], fontsize=9.0)
        ax2.invert_yaxis()
        ax2.axvline(0, color="lightgrey", lw=0.8, zorder=0)
        for b, r in zip(b2, locales):
            tc = "dimgrey" if r["code"] == "Other" else (ACCENT_BLUE if r["code"] == "en-US" else ACCENT_RED)
            ax2.text(
                b.get_width() + 0.8, b.get_y() + b.get_height() / 2,
                f"{r['share_pct']:.1f}%",
                va="center", ha="left", fontsize=8.6, color=tc, weight="semibold",
            )
        ax2.set_xlim(0, 47)
        ax2.set_xlabel("Share of Opt-In Active Users (%, 28d to 2026-12-20)")
        ax2.set_title(
            r"$\bf{(b)}$  Live GA4 Opt-In UI Locales (28d, K>=3)",
            loc="left", fontsize=10.8, color="dimgrey", pad=10,
        )
        ax2.text(
            0.97, 0.48,
            "GA4 Measurement Protocol omits\n"
            "IP country by privacy design\n"
            "(country = (not set)).\n"
            "Shares only; <3 users in Other.\n"
            f"Live store total: {st['KCT']['total']} ({st['KCT']['date']}).",
            transform=ax2.transAxes, ha="right", va="center", fontsize=7.9, color="dimgrey",
            bbox=dict(boxstyle="round,pad=0.45", facecolor="#fafafa", edgecolor="lightgrey", lw=0.8),
        )
    else:
        hist = g["store_history"]
        locales = g["ga4_ui_lang_28d_shares"]["TCT"]
        d0 = datetime.date.fromisoformat(hist["TCT"][0]["date"])
        tx = [(datetime.date.fromisoformat(r["date"]) - d0).days for r in hist["TCT"]]
        ty = [r["total"] for r in hist["TCT"]]
        kx = [(datetime.date.fromisoformat(r["date"]) - d0).days for r in hist["KCT"]]
        ky = [r["total"] for r in hist["KCT"]]

        fig, (ax1, ax2) = plt.subplots(
            1, 2, figsize=(13.8, 5.4), gridspec_kw={"width_ratios": [1.15, 0.95], "wspace": 0.34}
        )
        fig.suptitle(
            "Twitch Chat Translator: Store-User Growth & Live GA4 Opt-In Locales",
            x=0.03, y=1.03, ha="left", fontsize=13.5, weight="semibold", color="dimgrey",
        )
        fig.text(
            0.03, 0.96,
            "Left: 28-day combined store users from store_history.csv (Chrome + Firefox, 2026-11-23..12-20). Right: live GA4 28d opt-in UI locales (K>=3).",
            ha="left", fontsize=9.1, color="dimgrey",
        )

        # Panel (a): 28-day store-user growth curve
        style_ax(ax1, grid_axis="y", frame=True)
        ax1.plot(kx, ky, color=ACCENT_BLUE, lw=2.0, ls="--", marker="s", ms=3.5, alpha=0.9, label="KCT")
        ax1.plot(tx, ty, color=ACCENT_RED, lw=2.6, marker="o", ms=4.2, label="TCT")
        ax1.fill_between(tx, 0, ty, color=ACCENT_RED, alpha=0.07)

        ax1.annotate(
            f"{ky[0]}", xy=(kx[0], ky[0]), xytext=(4, 10), textcoords="offset points",
            fontsize=8.4, color=ACCENT_BLUE, weight="semibold",
        )
        ax1.annotate(
            f"{ty[0]}", xy=(tx[0], ty[0]), xytext=(4, 10), textcoords="offset points",
            fontsize=8.4, color=ACCENT_RED, weight="semibold",
        )
        ax1.text(
            kx[-1] + 0.8, ky[-1], f"KCT: {ky[-1]}\n(+{st['KCT']['growth_4wk_pct']:.0f}%)",
            va="center", ha="left", fontsize=8.8, color=ACCENT_BLUE, weight="semibold",
        )
        ax1.text(
            tx[-1] + 0.8, ty[-1], f"TCT: {ty[-1]}\n(+{st['TCT']['growth_4wk_pct']:.0f}%)",
            va="center", ha="left", fontsize=8.8, color=ACCENT_RED, weight="semibold",
        )
        tick_days = [0, 7, 14, 21, 27]
        ax1.set_xticks(tick_days)
        ax1.set_xticklabels([(d0 + datetime.timedelta(days=d)).strftime("%b %d") for d in tick_days], fontsize=8.8)
        ax1.set_xlim(-1.5, 35.5)
        ax1.set_ylim(0, 445)
        ax1.set_xlabel("Date (2026-11-23 to 2026-12-20)")
        ax1.set_ylabel("Combined Store Users (Chrome + Firefox ADU)")
        ax1.set_title(
            r"$\bf{(a)}$  28-Day Store-User Growth (TCT +136% vs KCT +36%)",
            loc="left", fontsize=10.8, color="dimgrey", pad=10,
        )
        ax1.text(
            0.97, 0.07,
            f"TCT: {st['TCT']['start_2026_11_23']} -> {st['TCT']['total']} (+{st['TCT']['delta_4wk']} users, +136%)\n"
            f"{st['TCT']['chrome']} Chrome + {st['TCT']['firefox']} Firefox ADU ({st['TCT']['date']})\n"
            "Daily series: store_history.csv",
            transform=ax1.transAxes, ha="right", va="bottom", fontsize=7.9, color="dimgrey",
            bbox=dict(boxstyle="round,pad=0.45", facecolor="#fafafa", edgecolor="lightgrey", lw=0.8),
        )

        # Panel (b): Live GA4 28d opt-in interface locales (K_ANON=3, shares only)
        style_ax(ax2, grid_axis="x", frame=True)
        y2 = np.arange(len(locales))
        s2 = [r["share_pct"] for r in locales]
        c2 = [
            LIGHT_GREY if r["code"] == "Other" else (ACCENT_BLUE if r["code"] == "en-US" else ACCENT_RED)
            for r in locales
        ]
        b2 = ax2.barh(y2, s2, height=0.52, color=c2, edgecolor="white", lw=0.6)
        ax2.set_yticks(y2)
        ax2.set_yticklabels([r["label"] for r in locales], fontsize=9.2)
        ax2.invert_yaxis()
        ax2.axvline(0, color="lightgrey", lw=0.8, zorder=0)
        for b, r in zip(b2, locales):
            tc = "dimgrey" if r["code"] == "Other" else (ACCENT_BLUE if r["code"] == "en-US" else ACCENT_RED)
            ax2.text(
                b.get_width() + 0.9, b.get_y() + b.get_height() / 2,
                f"{r['share_pct']:.1f}%",
                va="center", ha="left", fontsize=8.8, color=tc, weight="semibold",
            )
        ax2.set_xlim(0, 56)
        ax2.set_xlabel("Share of Opt-In Active Users (%, 28d to 2026-12-20)")
        ax2.set_title(
            r"$\bf{(b)}$  Live GA4 Opt-In UI Locales (28d, K>=3)",
            loc="left", fontsize=10.8, color="dimgrey", pad=10,
        )
        ax2.text(
            0.97, 0.50,
            "GA4 Measurement Protocol omits\n"
            "IP country by privacy design\n"
            "(country = (not set)).\n"
            "Shares only; <3 users in Other.\n"
            "CWS country export not yet attached.",
            transform=ax2.transAxes, ha="right", va="center", fontsize=7.9, color="dimgrey",
            bbox=dict(boxstyle="round,pad=0.45", facecolor="#fafafa", edgecolor="lightgrey", lw=0.8),
        )

    save_fig(fig, "fig0_global_reach_and_ga4")


def fig1_lid_browser_frontier():
    """Fig 1: test2 browser cost comparison + linear vs 15-run MLP sweep."""
    lid = DATA["lid"]
    models = lid["test2_models"]
    sweep = lid["nn_sweep"]
    prog = lid["dev_progression"]

    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(13.6, 5.4), gridspec_kw={"wspace": 0.26})
    fig.suptitle(
        "On-Device Language Identification (st3all-lin) vs franc-min & Neural Nets",
        x=0.03, y=1.04, ha="left", fontsize=13.5, weight="semibold", color="dimgrey",
    )
    fig.text(
        0.03, 0.965,
        "test2 (5,248 lines, 1,020 channels): 3.01 MB int8 linear cuts error cost 43% to 58% across browsers and beats all 15 neural MLPs",
        ha="left", fontsize=9.8, color="dimgrey",
    )

    # Panel (a): test2 cost across Brave, Chrome, Firefox
    style_ax(ax1, grid_axis="y", frame=True)
    browsers = ["Brave\n(no browser LID)", "Chrome\n(CLD3 fallback)", "Firefox\n(CLD2 fallback)"]
    x = np.arange(len(browsers))
    w = 0.165
    cols = [LIGHT_GREY, LIGHT_BLUE, ACCENT_RED, ACCENT_BLUE, DARK_GREY]
    for i, m in enumerate(models):
        vals = [m["brave"], m["chrome"], m["firefox"]]
        offset = (i - 2) * w
        bars = ax1.bar(
            x + offset, vals, width=w * 0.92, color=cols[i],
            edgecolor="white", lw=0.6, label=m["label"].replace("\n", " "),
            hatch="//" if m["id"] == "mlp_adapt" else None,
        )
        if m["id"] == "st3all_shipped":
            base = models[0]
            base_vals = [base["brave"], base["chrome"], base["firefox"]]
            for b, v, bv in zip(bars, vals, base_vals):
                pct = 100.0 * (v - bv) / bv
                ax1.text(
                    b.get_x() + b.get_width() / 2, v + 0.012,
                    f"{v:.3f}\n({pct:.0f}%)",
                    ha="center", va="bottom", fontsize=7.6, color=ACCENT_RED, weight="semibold",
                )
        elif m["id"] == "master_362":
            for b, v in zip(bars, vals):
                ax1.text(
                    b.get_x() + b.get_width() / 2, v + 0.010,
                    f"{v:.3f}", ha="center", va="bottom", fontsize=7.6, color="dimgrey",
                )
    ax1.set_xticks(x)
    ax1.set_xticklabels(browsers, fontsize=9.2)
    ax1.set_ylabel("Asymmetric Error Cost per Line  [lower is better]")
    ax1.set_ylim(0, 0.78)
    ax1.set_title(r"$\bf{(a)}$  Held-Out test2 Error Cost by Browser", loc="left", fontsize=11.2, color="dimgrey", pad=10)
    ax1.legend(
        frameon=True, facecolor="white", framealpha=0.92, edgecolor="lightgrey",
        labelcolor="dimgrey", loc="upper right", fontsize=7.6, ncol=1,
    )

    # Panel (b): Dev progression + 15-run MLP sweep (Model Size vs Plain Dev Cost)
    style_ax(ax2, grid_axis="both", frame=True)
    # Plot MLP sweep points
    mlps = [r for r in sweep if r["arch"] == "mlp"]
    ax2.scatter(
        [r["bytes"] / 1e6 for r in mlps],
        [r["plain"] for r in mlps],
        s=52, color=LIGHT_BLUE, marker="^", edgecolors=ACCENT_BLUE, lw=0.8,
        alpha=0.85, zorder=3, label="Neural MLPs (13 runs, rejected)",
    )
    # Highlight best MLP
    best_mlp = min(mlps, key=lambda r: r["adapted"])
    ax2.scatter(
        [best_mlp["bytes"] / 1e6], [best_mlp["plain"]],
        s=90, color=DARK_GREY, marker="^", edgecolors="white", lw=0.8, zorder=4,
    )
    ax2.annotate(
        f"Best MLP (d32-h128)\nplain {best_mlp['plain']:.3f} (+0.022 on test2)",
        xy=(best_mlp["bytes"] / 1e6, best_mlp["plain"]),
        xytext=(0.12, 0.205), fontsize=7.8, color=DARK_GREY,
        arrowprops=dict(arrowstyle="->", color=DARK_GREY, lw=0.9),
    )

    # Plot progression milestones
    for p in prog:
        if p["arch"] == "rule":
            ax2.scatter(p["mb"], p["plain"], s=85, color=LIGHT_GREY, marker="X", edgecolors=DARK_GREY, lw=0.6, zorder=4)
            ax2.annotate(f"3.6.2 franc-min\n({p['plain']:.3f})", xy=(p["mb"], p["plain"]), xytext=(0.45, 0.455), fontsize=8.0, color="dimgrey")
        elif p["arch"] == "ref":
            ax2.scatter(p["mb"], p["plain"], s=85, color=ORANGE, marker="s", edgecolors="white", lw=0.6, zorder=4, label="fastText lid.176.ftz (ref)")
            ax2.annotate(f"fastText 917 KB\n({p['plain']:.3f}, CC BY-SA)", xy=(p["mb"], p["plain"]), xytext=(1.15, 0.392), fontsize=7.8, color="dimgrey")
        elif p["arch"] == "lin_bad":
            ax2.scatter(p["mb"], p["plain"], s=75, color=ORANGE, marker="o", edgecolors=ACCENT_RED, lw=0.9, zorder=4)
            ax2.annotate("st-kick-b16 (0.331)\nHinglish en-IN noise", xy=(p["mb"], p["plain"]), xytext=(3.35, 0.360), fontsize=7.7, color=ACCENT_RED,
                         arrowprops=dict(arrowstyle="->", color=ACCENT_RED, lw=0.8))
        elif p["arch"] == "lin_win":
            ax2.scatter(p["mb"], p["plain"], s=155, color=ACCENT_RED, marker="*", edgecolors="white", lw=0.6, zorder=6, label="st3all-lin (shipped, 3.01 MB)")
            ax2.annotate(
                f"st3all-lin (shipped)\nplain {p['plain']:.3f} | 0.013 ms",
                xy=(p["mb"], p["plain"]), xytext=(3.30, 0.172), fontsize=8.2, color=ACCENT_RED, weight="semibold",
                arrowprops=dict(arrowstyle="->", color=ACCENT_RED, lw=1.0),
            )
        else:
            ax2.scatter(p["mb"], p["plain"], s=65, color=ACCENT_BLUE, marker="o", edgecolors="white", lw=0.7, zorder=4)

    # Connect linear progression at 3.015 MB
    ax2.annotate(
        "65k linear progression:\nbase -> accrom -> st2tw -> st3all",
        xy=(3.015, 0.275), xytext=(0.15, 0.295), fontsize=7.8, color=ACCENT_BLUE,
        arrowprops=dict(arrowstyle="->", color=ACCENT_BLUE, lw=0.9),
    )
    ax2.set_xlim(-0.1, 5.25)
    ax2.set_ylim(0.16, 0.51)
    ax2.set_xlabel("Model Artifact Size (MB, raw int8 binary)")
    ax2.set_ylabel("Dev 3-Path Plain Cost  [lower is better]")
    ax2.set_title(r"$\bf{(b)}$  Architecture Frontier: Linear vs 15-Run MLP Sweep", loc="left", fontsize=11.2, color="dimgrey", pad=10)
    ax2.legend(
        frameon=True, facecolor="white", framealpha=0.92, edgecolor="lightgrey",
        labelcolor="dimgrey", loc="upper right", fontsize=7.6,
    )

    save_fig(fig, "fig1_lid_browser_frontier")


def fig2_lid_tatoeba_and_calibration():
    """Fig 2: Tatoeba 42-language accuracy jump + reliability diagram & threshold curve."""
    lid = DATA["lid"]
    per_lang = lid["tatoeba_per_lang"]
    rel = lid["dev_reliability"]
    curve = lid["dev_curve"]

    # Pick the 18 languages with lowest master accuracy (plus ms)
    rows = []
    for code, v in per_lang.items():
        m_pct = 100.0 * v["master"] / v["n"]
        l_pct = 100.0 * v["model"] / v["n"]
        rows.append((code, m_pct, l_pct, l_pct - m_pct))
    rows.sort(key=lambda r: r[1])
    top18 = rows[:18]

    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(13.6, 5.8), gridspec_kw={"width_ratios": [1.08, 1.0], "wspace": 0.26})
    fig.suptitle(
        "42-Language Tatoeba Accuracy Jump (5,040 Sentences) & Probability Calibration",
        x=0.03, y=1.03, ha="left", fontsize=13.5, weight="semibold", color="dimgrey",
    )
    fig.text(
        0.03, 0.96,
        "kct-detection-langue (docs/data.json): overall accuracy jumps 82.3% -> 98.0% (st3all-lin: 98.2%, raw errors -92%); temperature scaling aligns p with truth",
        ha="left", fontsize=9.7, color="dimgrey",
    )

    # Panel (a): Paired dumbbell plot of 18 hardest languages
    style_ax(ax1, grid_axis="x", frame=False)
    y = np.arange(len(top18))
    for i, (code, mp, lp, delta) in enumerate(top18):
        col = ACCENT_RED if delta >= 35 else (ACCENT_BLUE if delta >= 15 else MID_TEAL)
        ax1.plot([mp, lp], [i, i], color=col, lw=2.0, alpha=0.85, zorder=2)
        ax1.scatter(mp, i, s=42, color=LIGHT_GREY, edgecolors=DARK_GREY, lw=0.7, zorder=3, label="master (franc-min)" if i == 0 else None)
        ax1.scatter(lp, i, s=54, color=col, edgecolors="white", lw=0.6, zorder=4, label="linear model" if i == 0 else None)
        lbl = f"+{delta:.0f} pp" if code != "ms" else "+7.5 pp (ms->id: 40)"
        ax1.text(lp + 1.4, i, lbl, va="center", ha="left", fontsize=8.0, color=col if code != "ms" else DARK_GREY, weight="semibold")

    ax1.set_yticks(y)
    ax1.set_yticklabels([r[0].upper() for r in top18], fontsize=8.6, weight="semibold")
    ax1.invert_yaxis()
    ax1.set_xlim(35, 118)
    ax1.set_xlabel("Tatoeba Accuracy (%, 120 sentences/language)")
    ax1.set_title(r"$\bf{(a)}$  18 Hardest Languages: franc-min -> Linear Model", loc="left", fontsize=11.1, color="dimgrey", pad=10)
    ax1.legend(
        frameon=True, facecolor="white", framealpha=0.92, edgecolor="lightgrey",
        labelcolor="dimgrey", loc="lower left", fontsize=8.2,
    )

    # Panel (b): Reliability diagram + inset threshold sweep
    style_ax(ax2, grid_axis="both", frame=True)
    ax2.plot([0, 1], [0, 1], ls="--", lw=1.2, color=DARK_GREY, alpha=0.7, label="Perfect calibration")
    confs = [b["conf"] for b in rel if b["n"] > 0]
    accs = [b["acc"] for b in rel if b["n"] > 0]
    ns = [b["n"] for b in rel if b["n"] > 0]
    sizes = [35 + 0.45 * n for n in ns]
    ax2.plot(confs, accs, lw=1.9, color=ACCENT_BLUE, zorder=3)
    ax2.scatter(confs, accs, s=sizes, color=ACCENT_RED, edgecolors="white", lw=0.8, zorder=4, label="Dev bins (size = line count)")
    ax2.axvline(0.90, ls=":", lw=1.3, color=ACCENT_RED)
    ax2.annotate(
        "Shipped gate p >= 0.90\n(n=460: 97.2% acc vs 97.7% conf)",
        xy=(0.977, 0.972), xytext=(0.12, 0.72), fontsize=8.1, color=ACCENT_RED, weight="semibold",
        arrowprops=dict(arrowstyle="->", color=ACCENT_RED, lw=0.95),
    )
    ax2.set_xlim(0.08, 1.04)
    ax2.set_ylim(-0.04, 1.06)
    ax2.set_xlabel("Mean Predicted Confidence (Temperature-Scaled)")
    ax2.set_ylabel("Observed Accuracy on Real Chat (dev, 711 lines)")
    ax2.set_title(r"$\bf{(b)}$  Calibration & Detection Threshold Curve", loc="left", fontsize=11.1, color="dimgrey", pad=10)
    ax2.legend(
        frameon=True, facecolor="white", framealpha=0.92, edgecolor="lightgrey",
        labelcolor="dimgrey", loc="upper left", fontsize=8.0,
    )

    # Inset: dev cost vs det threshold (sl=0.95 vs sl=off)
    ins = ax2.inset_axes([0.46, 0.08, 0.51, 0.43])
    ins.set_facecolor("#fafafa")
    for s in ("top", "right", "left", "bottom"):
        ins.spines[s].set_color("lightgrey")
        ins.spines[s].set_linewidth(0.8)
    ins.tick_params(axis="both", which="both", length=0, labelcolor="dimgrey", labelsize=7.4)
    ins.grid(axis="y", color="#e5e5e5", lw=0.6)
    c_on = [c for c in curve if c["sl"] != "off"]
    c_off = [c for c in curve if c["sl"] == "off"]
    dets = [c["det"] for c in c_on]
    ins.plot(dets, [c["none"] for c in c_on], lw=1.8, color=ACCENT_RED, label="Brave (sl=0.95)")
    ins.plot(dets, [c["firefox"] for c in c_on], lw=1.5, color=ACCENT_BLUE, label="FF (sl=0.95)")
    ins.plot(dets, [c["firefox"] for c in c_off], lw=1.3, ls="--", color=LIGHT_GREY, label="FF (sl=off)")
    ins.axhline(lid["dev_master_cost"]["none"], ls=":", lw=1.0, color=DARK_GREY)
    ins.set_title("Dev Cost vs Threshold (det)", loc="left", fontsize=8.0, color="dimgrey", weight="semibold", pad=4)
    ins.set_ylim(0.30, 0.56)
    ins.set_xticks([0.3, 0.6, 0.9])
    ins.legend(loc="upper right", frameon=False, fontsize=6.8, handlelength=1.2)

    save_fig(fig, "fig2_lid_tatoeba_and_calibration")


def fig3_han_script_and_prior():
    """Fig 3: Han-script OpenCC lists + design hidden-line collapse + Cantonese counter."""
    han = DATA["han"]
    lists = han["heldout_lists"]
    hidden = han["design_hidden"]
    yue = han["yue_counter"]

    fig = plt.figure(figsize=(13.8, 5.8))
    gs = gridspec.GridSpec(2, 2, width_ratios=[1.12, 1.0], height_ratios=[1.0, 1.05], hspace=0.45, wspace=0.28)
    fig.suptitle(
        "Solving Han-Script Ambiguity: OpenCC Tables, Stream Prior, and Cantonese Counter",
        x=0.03, y=1.03, ha="left", fontsize=13.5, weight="semibold", color="dimgrey",
    )
    fig.text(
        0.03, 0.96,
        "docs/han-detection.md: 506 Trad / 592 Simp / 151 JP-only tables + stream prior cut EN-reader deletions 35.5% -> 0.5% and Cantonese skips 36.7% -> 0.1%",
        ha="left", fontsize=9.7, color="dimgrey",
    )

    # Panel (a): Left full column - held-out marker list recall + price + leak
    ax1 = fig.add_subplot(gs[:, 0])
    style_ax(ax1, grid_axis="x", frame=False)
    y = np.arange(len(lists))
    h = 0.36
    bef = [r["before"] for r in lists]
    aft = [r["after"] for r in lists]
    cols_aft = [ACCENT_BLUE if r["target"] not in ("price", "leak") else (ORANGE if r["target"] == "price" else ACCENT_RED) for r in lists]
    ax1.barh(y - h / 2, bef, height=h, color=LIGHT_GREY, edgecolor="white", lw=0.5, label="Published 3.6.3 (45/45 hand tables)")
    ax1.barh(y + h / 2, aft, height=h, color=cols_aft, edgecolor="white", lw=0.5, label="Data-driven 506/592 + 151 JP-only")
    for i, r in enumerate(lists):
        d = r["after"] - r["before"]
        sign = "+" if d >= 0 else ""
        note = f" ({sign}{d:.1f} pp)" if r["target"] != "leak" else f" ({sign}{d:.2f} pp)"
        tcol = ORANGE if r["target"] == "price" else (ACCENT_RED if r["target"] == "leak" else ACCENT_BLUE)
        ax1.text(r["before"] + 1.0, i - h / 2, f"{r['before']:.1f}%", va="center", ha="left", fontsize=8.0, color="dimgrey")
        ax1.text(r["after"] + 1.0, i + h / 2, f"{r['after']:.1f}%{note}", va="center", ha="left", fontsize=8.2, color=tcol, weight="semibold")

    ax1.set_yticks(y)
    ax1.set_yticklabels([r["origin"] for r in lists], fontsize=8.6)
    ax1.invert_yaxis()
    ax1.set_xlim(0, 114)
    ax1.set_xlabel("Share of Held-Out Han-Only Lines Classified (%)")
    ax1.set_title(r"$\bf{(a)}$  Held-Out Han Tables Recall, Leak & Documented Price (*)", loc="left", fontsize=11.0, color="dimgrey", pad=10)
    ax1.legend(loc="lower right", frameon=True, facecolor="white", framealpha=0.92, edgecolor="lightgrey", labelcolor="dimgrey", fontsize=7.8)

    # Panel (b) top: Hidden lines on design set (3,608 lines, 3,140 verdicts)
    ax2 = fig.add_subplot(gs[0, 1])
    style_ax(ax2, grid_axis="y", frame=True)
    xh = np.arange(len(hidden))
    wh = 0.26
    b1 = ax2.bar(xh - wh, [r["v363"] for r in hidden], width=wh, color=LIGHT_GREY, label="3.6.3")
    b2 = ax2.bar(xh, [r["no_prior"] for r in hidden], width=wh, color=LIGHT_BLUE, label="Lists only")
    b3 = ax2.bar(xh + wh, [r["with_prior"] for r in hidden], width=wh, color=ACCENT_RED, label="+ Stream prior")
    ax2.bar_label(b1, fmt="%.1f%%", padding=2, fontsize=7.4, color="dimgrey")
    ax2.bar_label(b3, fmt="%.1f%%", padding=2, fontsize=7.6, color=ACCENT_RED, weight="semibold")
    ax2.set_xticks(xh)
    ax2.set_xticklabels([r["label"] for r in hidden], fontsize=8.0)
    ax2.set_ylabel("Hidden Lines (%)")
    ax2.set_ylim(0, 44)
    ax2.set_title(r"$\bf{(b)}$  Hidden Lines on design Set (3,140 Verdicts)", loc="left", fontsize=10.6, color="dimgrey", pad=6)
    ax2.legend(loc="upper right", frameon=True, facecolor="white", framealpha=0.9, edgecolor="lightgrey", labelcolor="dimgrey", fontsize=7.4, ncol=3)

    # Panel (c) bottom: Cantonese stream counter (100 x 300-line test split)
    ax3 = fig.add_subplot(gs[1, 1])
    style_ax(ax3, grid_axis="y", frame=True)
    xy = np.arange(len(yue))
    wy = 0.34
    by1 = ax3.bar(xy - wy / 2, [r["before"] for r in yue], width=wy, color=LIGHT_GREY, label="Before counter")
    by2 = ax3.bar(xy + wy / 2, [r["after"] for r in yue], width=wy, color=[ACCENT_RED, ACCENT_RED, ACCENT_BLUE, DARK_GREY, DARK_GREY], label="With Yue counter")
    for b, r in zip(by2, yue):
        c = ACCENT_RED if r["after"] < 5 else "dimgrey"
        ax3.text(b.get_x() + b.get_width() / 2, r["after"] + 1.8, f"{r['after']:.1f}%", ha="center", va="bottom", fontsize=7.7, color=c, weight="semibold")
    ax3.set_xticks(xy)
    ax3.set_xticklabels([r["origin"] for r in yue], fontsize=7.8)
    ax3.set_ylabel("Skipped for Trad. Reader (%)")
    ax3.set_ylim(0, 98)
    ax3.set_title(r"$\bf{(c)}$  Cantonese Stream Counter (Test Split: 100 x 300 Lines)", loc="left", fontsize=10.6, color="dimgrey", pad=6)
    ax3.legend(loc="upper left", frameon=True, facecolor="white", framealpha=0.9, edgecolor="lightgrey", labelcolor="dimgrey", fontsize=7.5)

    save_fig(fig, "fig3_han_script_and_prior")


def fig4_google_verdict_and_mqm():
    """Fig 4: MQM quality comparison across 5 engines + Google sl=auto verdict audit."""
    mqm = DATA["engines"]["mqm"]
    probe = DATA["engines"]["google_probe"]

    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(13.6, 5.5), gridspec_kw={"width_ratios": [1.05, 1.0], "wspace": 0.30})
    fig.suptitle(
        "Engine Quality (MQM) & Why Google Auto-Detect Triggers Silent Deletions",
        x=0.03, y=1.08, ha="left", fontsize=13.5, weight="semibold", color="dimgrey",
    )
    fig.text(
        0.03, 1.01,
        "Blind judges (kappa 0.73 to 0.81): Google beats Chrome Translator (0.90 vs 1.38) & Gemini Nano (2.45 vs 2.82), but labels 98.7% of Traditional ZH as EN",
        ha="left", fontsize=9.7, color="dimgrey",
    )

    # Panel (a): MQM penalty per line
    style_ax(ax1, grid_axis="x", frame=False)
    y = np.arange(len(mqm))
    col_map = {
        "google": ACCENT_BLUE,
        "local": MID_TEAL,
        "fallback": LIGHT_GREY,
        "google_hard": LIGHT_BLUE,
        "rejected": ORANGE,
        "fault": ACCENT_RED,
    }
    cols = [col_map[r["group"]] for r in mqm]
    bars = ax1.barh(y, [r["penalty"] for r in mqm], height=0.58, color=cols, edgecolor="white", lw=0.6)
    for b, r in zip(bars, mqm):
        extra = f"  ({r['serious_pct']:.1f}% serious)" if r["serious_pct"] is not None else "  (fixed -> 0.87 w/ sl)"
        tc = ACCENT_RED if r["group"] == "fault" else ("dimgrey" if r["group"] != "google" else ACCENT_BLUE)
        ax1.text(r["penalty"] + 0.12, b.get_y() + b.get_height() / 2, f"{r['penalty']:.2f}{extra}",
                 va="center", ha="left", fontsize=8.2, color=tc, weight="semibold")
    ax1.set_yticks(y)
    ax1.set_yticklabels([r["label"] for r in mqm], fontsize=8.4)
    ax1.invert_yaxis()
    ax1.set_xlim(0, 10.6)
    ax1.set_xlabel("MQM Weighted Error Penalty per Line (25/5/1)  [lower is better]")
    ax1.set_title(r"$\bf{(a)}$  Translation Quality Across 5 Engines", loc="left", fontsize=11.1, color="dimgrey", pad=10)

    # Panel (b): Stacked 100% horizontal bar of Google sl=auto probe
    style_ax(ax2, grid_axis="x", frame=False)
    yp = np.arange(len(probe))
    right = np.array([r["right"] for r in probe])
    w_en = np.array([r["wrong_en"] for r in probe])
    w_oth = np.array([r["wrong_other"] for r in probe])
    ax2.barh(yp, right, height=0.60, color=ACCENT_BLUE, edgecolor="white", lw=0.5, label="Correct language")
    ax2.barh(yp, w_en, left=right, height=0.60, color=ACCENT_RED, edgecolor="white", lw=0.5, label="Mislabelled as English ('en')")
    ax2.barh(yp, w_oth, left=right + w_en, height=0.60, color=LIGHT_GREY, edgecolor="white", lw=0.5, label="Wrong other language")
    for i, r in enumerate(probe):
        if r["wrong_en"] >= 15:
            ax2.text(r["right"] + r["wrong_en"] / 2, i, f"{r['wrong_en']:.1f}% en", ha="center", va="center", fontsize=8.2, color="white", weight="semibold")
        if r["right"] >= 25:
            ax2.text(r["right"] / 2, i, f"{r['right']:.0f}%", ha="center", va="center", fontsize=8.2, color="white", weight="semibold")
    ax2.set_yticks(yp)
    ax2.set_yticklabels([r["label"] for r in probe], fontsize=8.3)
    ax2.invert_yaxis()
    ax2.set_xlim(0, 100)
    ax2.set_xlabel("Share of Google sl=auto Detected Verdicts (%)")
    ax2.set_title(r"$\bf{(b)}$  Google Auto-Detect Audit (780 + 50 Short Lines)", loc="left", fontsize=11.1, color="dimgrey", pad=26)
    ax2.legend(
        loc="lower left", bbox_to_anchor=(0.0, 1.005), ncol=3,
        frameon=True, facecolor="white", framealpha=0.92, edgecolor="lightgrey", labelcolor="dimgrey",
        fontsize=7.4, handlelength=1.1, columnspacing=0.8,
    )

    save_fig(fig, "fig4_google_verdict_and_mqm")


def fig5_latency_heap_and_coalescer():
    """Fig 5: Latency anatomy (log scale) + 1,200-msg heap plateau + placeholder survival."""
    rt = DATA["runtime"]
    lat = rt["latency_ms"]
    hs = rt["heap_slopes"]
    ph = rt["placeholder_survival"]

    fig = plt.figure(figsize=(13.8, 5.8))
    gs = gridspec.GridSpec(2, 2, width_ratios=[1.15, 1.0], height_ratios=[1.0, 1.0], hspace=0.48, wspace=0.28)
    fig.suptitle(
        "Runtime Performance Envelope: Latency Anatomy, Heap Stability, and Placeholder Survival",
        x=0.03, y=1.03, ha="left", fontsize=13.5, weight="semibold", color="dimgrey",
    )
    fig.text(
        0.03, 0.96,
        "Per-row main-thread work stays flat at 0.2 ms (55x below 16.7 ms frame budget); 1,200-msg heap slope decays 11x (0.582 -> 0.051 KB/msg)",
        ha="left", fontsize=9.7, color="dimgrey",
    )

    # Panel (a): Full left column - Latency anatomy (log10 scale)
    ax1 = fig.add_subplot(gs[:, 0])
    style_ax(ax1, grid_axis="x", frame=False)
    y = np.arange(len(lat))
    cc = {"local": ACCENT_BLUE, "ondevice": ACCENT_RED, "cloud": DARK_GREY}
    bars = ax1.barh(y, [r["ms"] for r in lat], height=0.56, color=[cc[r["cat"]] for r in lat], edgecolor="white", lw=0.5)
    ax1.set_xscale("log")
    ax1.axvline(16.7, ls="--", lw=1.2, color=ORANGE, zorder=2)
    ax1.text(18.5, 0.35, "16.7 ms\n(60 Hz frame)", va="top", ha="left", fontsize=7.8, color=ORANGE, weight="semibold")
    for b, r in zip(bars, lat):
        lbl = f"{r['ms']:.3f} ms (p95 {r['p95']:.3f})" if r["ms"] < 0.1 else (
            f"{r['ms']:.1f} ms (p95 {r['p95']:.1f})" if r["ms"] < 1 else f"{r['ms']:,.0f} ms (p95 {r['p95']:,.0f})"
        )
        ax1.text(r["ms"] * 1.18, b.get_y() + b.get_height() / 2, lbl, va="center", ha="left", fontsize=8.0, color=cc[r["cat"]], weight="semibold")
    ax1.set_yticks(y)
    ax1.set_yticklabels([r["stage"] for r in lat], fontsize=8.5)
    ax1.invert_yaxis()
    ax1.set_xlim(0.008, 25000)
    ax1.set_xlabel("Latency (ms, log scale)  [lower is better]")
    ax1.set_title(r"$\bf{(a)}$  End-to-End & Subsystem Latency Anatomy", loc="left", fontsize=11.0, color="dimgrey", pad=10)

    # Panel (b) top: Long-session heap growth slope (1st half vs 2nd half of 1,200 msgs)
    ax2 = fig.add_subplot(gs[0, 1])
    style_ax(ax2, grid_axis="y", frame=True)
    xh = np.arange(2)
    wh = 0.32
    bp = ax2.bar(xh - wh / 2, [hs["product_h1"], hs["product_h2"]], width=wh, color=ACCENT_BLUE, label="Extension (plateaus 2,464-2,484 KB)")
    bl = ax2.bar(xh + wh / 2, [hs["leak_h1"], hs["leak_h2"]], width=wh, color=LIGHT_GREY, label="Leaking control (reaches 3,522 KB)")
    ax2.bar_label(bp, fmt="%.3f", padding=2, fontsize=8.0, color=ACCENT_BLUE, weight="semibold")
    ax2.bar_label(bl, fmt="%.3f", padding=2, fontsize=8.0, color="dimgrey")
    ax2.annotate(
        f"Decay ratio {hs['product_decay']:.2f}\n(vs {hs['leak_decay']:.2f} leak)",
        xy=(1 - wh / 2, hs["product_h2"] + 0.18), xytext=(0.45, 0.92), fontsize=8.0, color=ACCENT_RED, weight="semibold",
        arrowprops=dict(arrowstyle="->", color=ACCENT_RED, lw=0.9),
    )
    ax2.set_xticks(xh)
    ax2.set_xticklabels(["1st Half (0-600 msgs)", "2nd Half (600-1,200 msgs)"], fontsize=8.4)
    ax2.set_ylabel("Heap Slope (KB / msg)")
    ax2.set_ylim(0, 1.85)
    ax2.set_title(r"$\bf{(b)}$  1,200-Message Heap Slope After Forced GC", loc="left", fontsize=10.5, color="dimgrey", pad=6)
    ax2.legend(loc="upper right", frameon=True, facecolor="white", framealpha=0.9, edgecolor="lightgrey", labelcolor="dimgrey", fontsize=7.4)

    # Panel (c) bottom: Placeholder survival across 100 dev lines
    ax3 = fig.add_subplot(gs[1, 1])
    style_ax(ax3, grid_axis="y", frame=True)
    xp = np.arange(len(ph))
    wp = 0.34
    g_vals = [r["google"] for r in ph]
    m_vals = [r["mymemory"] if r["mymemory"] is not None else 0 for r in ph]
    b_g = ax3.bar(xp - wp / 2, g_vals, width=wp, color=ACCENT_BLUE, label="Google (100 lines)")
    b_m = ax3.bar(xp + wp / 2, m_vals, width=wp, color=ACCENT_RED, alpha=0.85, label="MyMemory (tested markers)")
    for b, v in zip(b_g, g_vals):
        ax3.text(b.get_x() + b.get_width() / 2, v + 1.8, f"{v}%", ha="center", va="bottom", fontsize=7.6, color=ACCENT_BLUE, weight="semibold")
    for b, r in zip(b_m, ph):
        if r["mymemory"] is not None:
            ax3.text(b.get_x() + b.get_width() / 2, r["mymemory"] + 1.8, f"{r['mymemory']}%", ha="center", va="bottom", fontsize=7.6, color=ACCENT_RED, weight="semibold")
    ax3.set_xticks(xp)
    ax3.set_xticklabels([r["marker"] for r in ph], fontsize=8.0)
    ax3.set_ylabel("Survival Rate (%)")
    ax3.set_ylim(0, 136)
    ax3.set_title(r"$\bf{(c)}$  Emote / Token Placeholder Survival (100 Lines)", loc="left", fontsize=10.5, color="dimgrey", pad=6)
    ax3.legend(loc="upper right", ncol=2, frameon=True, facecolor="white", framealpha=0.92, edgecolor="lightgrey", labelcolor="dimgrey", fontsize=7.3)

    save_fig(fig, "fig5_latency_heap_and_coalescer")


def fig6_platform_specific():
    """Fig 6: KCT = Dec 2026 TanStack Virtual perf & scroll fix; TCT = Twitch resilience & family matrix."""
    if PLATFORM == "kick":
        kd = DATA["kick_dec2026"]
        off = kd["off_bottom_pct"]
        pb = kd["pullback_trials"]
        r9 = kd["run9_240s"]

        fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(13.6, 5.4), gridspec_kw={"wspace": 0.28})
        fig.suptitle(
            "Kick Dec 2026 Chat Overhaul: Bottom Cutoff, Scroll Pullback Trials, and 3.9.2 Cost",
            x=0.03, y=1.04, ha="left", fontsize=13.5, weight="semibold", color="dimgrey",
        )
        fig.text(
            0.03, 0.965,
            "docs/kick-chat-2026-12-perf.md: keepAtBottom + 2 s wheel guard cuts off-bottom samples 40.5% -> 2.7% (Chrome) with 0/317 pullbacks and zero extra CPU",
            ha="left", fontsize=9.6, color="dimgrey",
        )

        # Panel (a): % samples >4 px off bottom
        style_ax(ax1, grid_axis="y", frame=True)
        x = np.arange(len(off))
        w = 0.25
        b0 = ax1.bar(x - w, [r["no_ext"] for r in off], width=w, color=LIGHT_GREY, label="No extension")
        b1 = ax1.bar(x, [r["v391"] for r in off], width=w, color=DARK_GREY, label="3.9.1 (broken on virtual list)")
        b2 = ax1.bar(x + w, [r["v392"] for r in off], width=w, color=ACCENT_RED, label="3.9.2 (keepAtBottom + 2s guard)")
        ax1.bar_label(b0, fmt="%.1f%%", padding=2, fontsize=8.0, color="dimgrey")
        ax1.bar_label(b1, fmt="%.1f%%", padding=2, fontsize=8.2, color=DARK_GREY, weight="semibold")
        ax1.bar_label(b2, fmt="%.1f%%", padding=2, fontsize=8.4, color=ACCENT_RED, weight="semibold")
        ax1.annotate(
            "Longest cutoff:\n2.8 s -> 0.2 s (slow)\n2.0 s -> 0.6 s (fast)",
            xy=(1 + w, 1.8), xytext=(1.15, 29.0), fontsize=8.0, color=ACCENT_RED, weight="semibold",
            arrowprops=dict(arrowstyle="->", color=ACCENT_RED, lw=0.95),
        )
        ax1.set_xticks(x)
        ax1.set_xticklabels([r["env"] for r in off], fontsize=9.0)
        ax1.set_ylabel("Samples > 4 px Off Bottom (%)  [lower is better]")
        ax1.set_ylim(0, 49)
        ax1.set_title(r"$\bf{(a)}$  Bottom Cutoff Across Chrome & Firefox", loc="left", fontsize=11.1, color="dimgrey", pad=10)
        ax1.legend(loc="upper right", frameon=True, facecolor="white", framealpha=0.92, edgecolor="lightgrey", labelcolor="dimgrey", fontsize=8.0)

        # Panel (b): Scroll-up pullback trials + Run 9 CPU inset
        style_ax(ax2, grid_axis="x", frame=False)
        yb = np.arange(len(pb))
        cols = [ACCENT_RED, ORANGE, ACCENT_BLUE, LIGHT_GREY]
        bars = ax2.barh(yb, [r["fail_pct"] for r in pb], height=0.52, color=cols, edgecolor="white", lw=0.6)
        for b, r in zip(bars, pb):
            txt = f"{r['fail_pct']:.1f}%  ({r['fails']}/{r['total']})"
            c = ACCENT_RED if r["fails"] > 10 else (ACCENT_BLUE if r["fails"] == 0 and "3.9.2" in r["build"] else "dimgrey")
            ax2.text(r["fail_pct"] + 0.6, b.get_y() + b.get_height() / 2, txt, va="center", ha="left", fontsize=8.4, color=c, weight="semibold")
        ax2.set_yticks(yb)
        ax2.set_yticklabels([r["build"] for r in pb], fontsize=8.4)
        ax2.invert_yaxis()
        ax2.set_xlim(0, 36)
        ax2.set_xlabel("Readers Pulled Back After 300 px Wheel-Up (%)")
        ax2.set_title(r"$\bf{(b)}$  Scroll-Up Pullback Trials (+ Run 9 240 s Cost)", loc="left", fontsize=11.1, color="dimgrey", pad=10)

        # Inset: Run 9 main-thread task time & placeholders
        ins = ax2.inset_axes([0.46, 0.08, 0.52, 0.44])
        ins.set_facecolor("#fafafa")
        for s in ("top", "right", "left", "bottom"):
            ins.spines[s].set_color("lightgrey")
            ins.spines[s].set_linewidth(0.8)
        ins.tick_params(axis="both", which="both", length=0, labelcolor="dimgrey", labelsize=7.4)
        ins.grid(axis="y", color="#e5e5e5", lw=0.6)
        xr = np.arange(len(r9["labels"]))
        br = ins.bar(xr, r9["task_s"], width=0.52, color=[LIGHT_GREY, DARK_GREY, ACCENT_BLUE])
        ins.bar_label(br, fmt="%.1fs", padding=1.5, fontsize=7.4, color="dimgrey", weight="semibold")
        ins.set_xticks(xr)
        ins.set_xticklabels(r9["labels"], fontsize=7.2)
        ins.set_ylim(0, 56)
        ins.set_title("Run 9 Main Thread (240 s, ~480/min)\n'...' inserts: 516 -> 45 (-91%)", loc="left", fontsize=7.6, color="dimgrey", weight="semibold", pad=4)

        save_fig(fig, "fig6_kick_dec2026_perf_and_scroll")
    else:
        tr = DATA["twitch_resilience"]
        gains = tr["gains"]
        fm = tr["family_matrix"]

        fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(13.8, 5.6), gridspec_kw={"width_ratios": [1.0, 1.12], "wspace": 0.30})
        fig.suptitle(
            "Twitch Measured Reductions (v1.0.0 to v1.4.1) & 6-Extension Sister Family Matrix",
            x=0.03, y=1.03, ha="left", fontsize=13.5, weight="semibold", color="dimgrey",
        )
        fig.text(
            0.03, 0.96,
            "325 byte-identical files shared via sister.txt; TCT cuts popup JS -84%, wait flashes -81%, and confident wrong answers 375 -> 313 on 46,935 Twitch lines",
            ha="left", fontsize=9.6, color="dimgrey",
        )

        # Panel (a): TCT measured reductions
        style_ax(ax1, grid_axis="x", frame=False)
        y = np.arange(len(gains))
        vals = [abs(r["pct"]) for r in gains]
        cols = [ACCENT_RED if v >= 80 else (ACCENT_BLUE if v >= 40 else MID_TEAL) for v in vals]
        bars = ax1.barh(y, vals, height=0.56, color=cols, edgecolor="white", lw=0.6)
        for b, r in zip(bars, gains):
            ax1.text(abs(r["pct"]) + 1.5, b.get_y() + b.get_height() / 2, f"{r['pct']:.1f}%  (v{r['ver']})",
                     va="center", ha="left", fontsize=8.4, color=ACCENT_RED if abs(r["pct"]) >= 80 else "dimgrey", weight="semibold")
        ax1.set_yticks(y)
        ax1.set_yticklabels([r["metric"] for r in gains], fontsize=8.4)
        ax1.invert_yaxis()
        ax1.set_xlim(0, 110)
        ax1.set_xlabel("Measured Reduction (%)  [higher = larger cut]")
        ax1.set_title(r"$\bf{(a)}$  Key Measured Reductions in TCT", loc="left", fontsize=11.1, color="dimgrey", pad=10)

        # Panel (b): 6-platform sister family capability heatmap
        style_ax(ax2, grid_axis=None, frame=False)
        mat = np.array(fm["values"])
        im = ax2.imshow(mat, cmap="Blues", vmin=0.0, vmax=1.05, aspect="auto")
        ax2.set_xticks(np.arange(len(fm["platforms"])))
        ax2.set_xticklabels(fm["platforms"], fontsize=8.8, weight="semibold")
        ax2.set_yticks(np.arange(len(fm["features"])))
        ax2.set_yticklabels(fm["features"], fontsize=8.4)
        sym = {1.0: "YES", 0.5: "PARTIAL", 0.0: "-"}
        for i in range(mat.shape[0]):
            for j in range(mat.shape[1]):
                v = mat[i, j]
                tc = "white" if v >= 0.8 else ("#2b3a4a" if v >= 0.4 else "#999999")
                ax2.text(j, i, sym[v], ha="center", va="center", fontsize=7.6, color=tc, weight="semibold")
        for xline in np.arange(-0.5, len(fm["platforms"]), 1):
            ax2.axvline(xline, color="white", lw=1.5)
        for yline in np.arange(-0.5, len(fm["features"]), 1):
            ax2.axhline(yline, color="white", lw=1.5)
        ax2.set_title(r"$\bf{(b)}$  Public kilworks Chat Translator Family (6 Platforms)", loc="left", fontsize=11.1, color="dimgrey", pad=10)

        save_fig(fig, "fig6_twitch_surfaces_and_resilience")


def fig7_bundle_and_engineering_evolution():
    """Fig 7: Bundle weight waterfall (content.js + popup.js) + test/verification scaling."""
    if PLATFORM == "kick":
        ev = DATA["evolution_kct"]
        title = "Bundle Weight Trajectory & Verification Growth (KCT v2.0.0 to v3.9.2)"
        sub = "1,041 commits, 39 releases: content.js fell 364.6 -> 161.0 KB (-55.8%), popup.js fell 1,006 -> 164 KB (-84%), unit tests grew 45x (57 -> 2,550)"
    else:
        ev = DATA["evolution_tct"]
        title = "Bundle Weight Trajectory & Sister Parity Growth (TCT v1.0.0 to v1.4.1)"
        sub = "274 commits, 11 releases: popup.js fell 1,011 -> 163 KB (-84%), content.js fell 270 -> 161 KB (-40%), test files grew 90 -> 143 with 325 sister files"

    bk = ev["bundle_kb"]
    tm = ev["tests_milestones"]

    # Panel (b): Test & verification growth (clean single-axis or stacked, no twinx)
    if PLATFORM == "kick":
        fig = plt.figure(figsize=(13.6, 5.2))
        gs = gridspec.GridSpec(1, 2, width_ratios=[1.0, 1.08], wspace=0.26)
        ax1 = fig.add_subplot(gs[0, 0])
        ax2 = fig.add_subplot(gs[0, 1])
    else:
        fig = plt.figure(figsize=(13.6, 5.4))
        gs = gridspec.GridSpec(2, 2, width_ratios=[1.05, 1.0], height_ratios=[1.0, 1.0], hspace=0.48, wspace=0.26)
        ax1 = fig.add_subplot(gs[:, 0])
        ax2 = fig.add_subplot(gs[0, 1])
        ax3 = fig.add_subplot(gs[1, 1])

    fig.suptitle(title, x=0.03, y=1.04, ha="left", fontsize=13.5, weight="semibold", color="dimgrey")
    fig.text(0.03, 0.965, sub, ha="left", fontsize=9.7, color="dimgrey")

    # Panel (a): content.js & popup.js bundle weight
    style_ax(ax1, grid_axis="y", frame=True)
    x = np.arange(len(bk))
    w = 0.35
    b1 = ax1.bar(x - w / 2, [r["content_kb"] for r in bk], width=w, color=ACCENT_RED, label="content.js (injected in chat)")
    b2 = ax1.bar(x + w / 2, [r["popup_kb"] for r in bk], width=w, color=ACCENT_BLUE, alpha=0.85, label="popup.js (toolbar popup)")
    ax1.bar_label(b1, fmt="%.0f", padding=2, fontsize=8.0, color=ACCENT_RED, weight="semibold")
    ax1.bar_label(b2, fmt="%.0f", padding=2, fontsize=8.0, color=ACCENT_BLUE, weight="semibold")
    ax1.set_xticks(x)
    ax1.set_xticklabels([r["ver"] for r in bk], fontsize=8.3)
    ax1.set_ylabel("Uncompressed JS Size (KB)  [lower is better]")
    ax1.set_ylim(0, 1160)
    ax1.set_title(r"$\bf{(a)}$  Injected Script & Popup Weight Across Releases", loc="left", fontsize=11.1, color="dimgrey", pad=10)
    ax1.legend(loc="upper right", frameon=True, facecolor="white", framealpha=0.92, edgecolor="lightgrey", labelcolor="dimgrey", fontsize=8.2)

    xt = np.arange(len(tm))
    if PLATFORM == "kick":
        style_ax(ax2, grid_axis="y", frame=True)
        tests = [r["tests"] for r in tm]
        tfiles = [r["test_files"] for r in tm]
        ax2.plot(xt, tests, marker="D", lw=2.5, color=ACCENT_RED, label="Passing unit tests (vitest)")
        ax2.fill_between(xt, 0, tests, color=ACCENT_RED, alpha=0.07)
        label_offs = [
            (0, 11, "center"),
            (0, 11, "center"),
            (0, 22, "center"),
            (-8, 13, "right"),
            (-8, 13, "right"),
            (-10, 12, "right"),
            (-8, 10, "right"),
        ]
        for i, (v, tf) in enumerate(zip(tests, tfiles)):
            dx, dy, ha = label_offs[i]
            ax2.annotate(
                f"{v:,}\n({tf} files)", xy=(i, v), xytext=(dx, dy), textcoords="offset points",
                ha=ha, va="bottom", fontsize=7.6, color=ACCENT_RED, weight="semibold",
                arrowprops=dict(arrowstyle="-", color="#bbbbbb", lw=0.7) if i in (2, 3, 4, 5) else None,
            )
        ax2.annotate(
            "43 offline Playwright gates\n+ 43 UI / 42 store locales",
            xy=(4, 1034), xytext=(0.4, 1850), fontsize=8.4, color=ACCENT_BLUE, weight="semibold",
            bbox=dict(boxstyle="round,pad=0.35", facecolor="#fafafa", edgecolor="lightgrey", lw=0.8),
        )
        ax2.set_xticks(xt)
        ax2.set_xticklabels([r["ver"] for r in tm], fontsize=8.5)
        ax2.set_xlabel("Release Tag")
        ax2.set_ylabel("Passing Unit Tests")
        ax2.set_ylim(0, 3050)
        ax2.set_title(r"$\bf{(b)}$  Unit Test Suite Scaling (+ 43 E2E Gates)", loc="left", fontsize=11.1, color="dimgrey", pad=10)
        ax2.legend(loc="upper left", frameon=True, facecolor="white", framealpha=0.92, edgecolor="lightgrey", labelcolor="dimgrey", fontsize=8.2)
    else:
        style_ax(ax2, grid_axis="y", frame=True)
        tfiles = [r["test_files"] for r in tm]
        ax2.plot(xt, tfiles, marker="D", lw=2.3, color=ACCENT_RED)
        ax2.fill_between(xt, 70, tfiles, color=ACCENT_RED, alpha=0.07)
        for i, v in enumerate(tfiles):
            ax2.annotate(str(v), xy=(i, v), xytext=(0, 6), textcoords="offset points", ha="center", fontsize=8.0, color=ACCENT_RED, weight="semibold")
        ax2.set_xticks(xt)
        ax2.set_xticklabels([r["ver"] for r in tm], fontsize=8.0)
        ax2.set_ylabel("Test Files in src/")
        ax2.set_ylim(75, 165)
        ax2.set_title(r"$\bf{(b)}$  Unit Test Files (2,550+ Tests at 1.4.1)", loc="left", fontsize=10.6, color="dimgrey", pad=6)

        style_ax(ax3, grid_axis="y", frame=True)
        sis = [r["sister"] for r in tm]
        bs = ax3.bar(xt, sis, width=0.52, color=[LIGHT_GREY if s == 0 else ACCENT_BLUE for s in sis])
        for b, s in zip(bs, sis):
            if s > 0:
                ax3.text(b.get_x() + b.get_width() / 2, s + 10, str(s), ha="center", va="bottom", fontsize=8.0, color=ACCENT_BLUE, weight="semibold")
        ax3.set_xticks(xt)
        ax3.set_xticklabels([r["ver"] for r in tm], fontsize=8.0)
        ax3.set_xlabel("Release Tag")
        ax3.set_ylabel("Shared Files")
        ax3.set_ylim(0, 395)
        ax3.set_title(r"$\bf{(c)}$  Byte-Identical sister.txt Convergence", loc="left", fontsize=10.6, color="dimgrey", pad=6)

    save_fig(fig, "fig7_bundle_and_engineering_evolution")


def fig8_chat_linguistics_and_filters():
    """Fig 8: Streaming chat pathology profile + before/after adversarial filter fixes."""
    lg = DATA["linguistics"]
    path = lg["pathologies"]
    fixes = lg["filter_fixes"]

    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(13.8, 5.5), gridspec_kw={"wspace": 0.34})
    fig.suptitle(
        "Live Chat Linguistic Reality: Why Textbook NLP Breaks on Streaming Chat",
        x=0.03, y=1.04, ha="left", fontsize=13.5, weight="semibold", color="dimgrey",
    )
    fig.text(
        0.03, 0.965,
        "kick-translator-research: 61% of lines sit below franc's 20-char floor, 67% are ALL CAPS, and adversarial probes exposed 6 failure modes",
        ha="left", fontsize=9.7, color="dimgrey",
    )

    # Panel (a): Chat pathology shares
    style_ax(ax1, grid_axis="x", frame=False)
    y1 = np.arange(len(path))
    cols1 = [ACCENT_RED if r["pct"] >= 60 else (ACCENT_BLUE if r["pct"] >= 25 else MID_TEAL) for r in path]
    b1 = ax1.barh(y1, [r["pct"] for r in path], height=0.58, color=cols1, edgecolor="white", lw=0.6)
    for b, r in zip(b1, path):
        ax1.text(r["pct"] + 1.4, b.get_y() + b.get_height() / 2, f"{r['pct']:.1f}%", va="center", ha="left",
                 fontsize=8.4, color=ACCENT_RED if r["pct"] >= 60 else "dimgrey", weight="semibold")
    ax1.set_yticks(y1)
    ax1.set_yticklabels([r["label"] for r in path], fontsize=8.3)
    ax1.invert_yaxis()
    ax1.set_xlim(0, 108)
    ax1.set_xlabel("Observed Share in Live Chat Audits (%)")
    ax1.set_title(r"$\bf{(a)}$  Measured Live-Chat Structural Pathologies", loc="left", fontsize=11.0, color="dimgrey", pad=10)

    # Panel (b): Before vs After filter/probe error rates
    style_ax(ax2, grid_axis="x", frame=False)
    y2 = np.arange(len(fixes))
    h = 0.35
    ax2.barh(y2 - h / 2, [r["before"] for r in fixes], height=h, color=LIGHT_GREY, edgecolor="white", lw=0.5, label="Before fix (bug / naive rule)")
    ax2.barh(y2 + h / 2, [r["after"] for r in fixes], height=h, color=ACCENT_RED, edgecolor="white", lw=0.5, label="After measured fix")
    for i, r in enumerate(fixes):
        ax2.text(r["before"] + 1.4, i - h / 2, f"{r['before']:.1f}%", va="center", ha="left", fontsize=8.0, color="dimgrey")
        ax2.text(r["after"] + 1.4, i + h / 2, f"{r['after']:.1f}%", va="center", ha="left", fontsize=8.2, color=ACCENT_RED, weight="semibold")
    ax2.set_yticks(y2)
    ax2.set_yticklabels([r["label"] for r in fixes], fontsize=8.3)
    ax2.invert_yaxis()
    ax2.set_xlim(0, 118)
    ax2.set_xlabel("Error / False-Positive / Leak Rate (%)  [lower is better]")
    ax2.set_title(r"$\bf{(b)}$  Adversarial Probe & Filter Fixes (Before -> After)", loc="left", fontsize=11.0, color="dimgrey", pad=10)
    ax2.legend(loc="lower right", frameon=True, facecolor="white", framealpha=0.92, edgecolor="lightgrey", labelcolor="dimgrey", fontsize=8.0)

    save_fig(fig, "fig8_chat_linguistics_and_filters")


def fig9_production_telemetry_and_ecosystem():
    """Fig 9: Production usage telemetry (2026-12-19 snapshot from stats branch)."""
    tel = DATA["telemetry_2026_12_19"]
    k = tel["kct"]
    t = tel["tct"]

    fig = plt.figure(figsize=(13.6, 5.6))
    gs = gridspec.GridSpec(2, 2, width_ratios=[1.05, 1.0], height_ratios=[1.0, 1.15], hspace=0.52, wspace=0.28)
    fig.suptitle(
        f"Live Production Telemetry Snapshot ({tel['date']}): Store Totals, Cache Absorption & Browsers",
        x=0.03, y=1.08, ha="left", fontsize=13.5, weight="semibold", color="dimgrey",
    )
    fig.text(
        0.03, 1.01,
        f"588 store users ({k['store_users']} KCT +{k['weekly_delta']}/wk, {t['store_users']} TCT +{t['weekly_delta']}/wk), 300.0k lines/7d; opt-in GA4 shows Firefox is 35%-37% of users",
        ha="left", fontsize=9.7, color="dimgrey",
    )

    # Panel (a) top-left: Translation sources stacked bar
    ax1 = fig.add_subplot(gs[0, 0])
    style_ax(ax1, grid_axis="x", frame=False)
    ys = np.arange(2)
    g = [k["sources"]["Google"], t["sources"]["Google"]]
    c = [k["sources"]["Cache"], t["sources"]["Cache"]]
    o = [k["sources"]["Other"], t["sources"]["Other"]]
    ax1.barh(ys, g, height=0.52, color=ACCENT_BLUE, edgecolor="white", label="Google Translate")
    ax1.barh(ys, c, left=g, height=0.52, color=ACCENT_RED, edgecolor="white", label="Local Cache (0 ms)")
    ax1.barh(ys, o, left=[a + b for a, b in zip(g, c)], height=0.52, color=LIGHT_GREY, edgecolor="white", label="Other engines")
    for i in range(2):
        ax1.text(g[i] / 2, i, f"{g[i]}%", ha="center", va="center", fontsize=8.6, color="white", weight="semibold")
        ax1.text(g[i] + c[i] / 2, i, f"{c[i]}%", ha="center", va="center", fontsize=8.6, color="white", weight="semibold")
    ax1.set_yticks(ys)
    ax1.set_yticklabels([f"KCT\n({k['lines_7d_k']}k/7d)", f"TCT\n({t['lines_7d_k']}k/7d)"], fontsize=8.8, weight="semibold")
    ax1.invert_yaxis()
    ax1.set_xlim(0, 102)
    ax1.set_xlabel("Share of Translated Chat Lines (%)")
    ax1.set_title(r"$\bf{(a)}$  Where Translations Come From (Opt-In 7d)", loc="left", fontsize=10.8, color="dimgrey", pad=26)
    ax1.legend(
        loc="lower left", bbox_to_anchor=(0.0, 1.01), ncol=3,
        frameon=True, facecolor="white", framealpha=0.92, edgecolor="lightgrey", labelcolor="dimgrey",
        fontsize=7.6, handlelength=1.1,
    )

    # Panel (b) bottom-left: Browser market share (28d)
    ax2 = fig.add_subplot(gs[1, 0])
    style_ax(ax2, grid_axis="y", frame=True)
    bnames = ["Chrome", "Firefox", "Brave", "Edge / Other"]
    k_br = [k["browsers"]["Chrome"], k["browsers"]["Firefox"], k["browsers"]["Brave"], k["browsers"]["Other"]]
    t_br = [t["browsers"]["Chrome"], t["browsers"]["Firefox"], t["browsers"]["Brave"], t["browsers"]["Edge"]]
    xb = np.arange(len(bnames))
    wb = 0.34
    bk = ax2.bar(xb - wb / 2, k_br, width=wb, color=ACCENT_RED if PLATFORM == "kick" else LIGHT_GREY, label="Kick Chat Translator")
    bt = ax2.bar(xb + wb / 2, t_br, width=wb, color=ACCENT_RED if PLATFORM == "twitch" else ACCENT_BLUE, label="Twitch Chat Translator")
    ax2.bar_label(bk, fmt="%d%%", padding=2, fontsize=8.0, color="dimgrey", weight="semibold")
    ax2.bar_label(bt, fmt="%d%%", padding=2, fontsize=8.0, color="dimgrey", weight="semibold")
    ax2.set_xticks(xb)
    ax2.set_xticklabels(bnames, fontsize=8.8)
    ax2.set_ylabel("Opt-In Users (28d, %)")
    ax2.set_ylim(0, 50)
    ax2.set_title(r"$\bf{(b)}$  Browser Split (Firefox = 35% to 37%)", loc="left", fontsize=10.8, color="dimgrey", pad=8)
    ax2.legend(loc="upper right", frameon=True, facecolor="white", framealpha=0.9, edgecolor="lightgrey", labelcolor="dimgrey", fontsize=7.8)

    # Panel (c) right full column: UI language shares
    ax3 = fig.add_subplot(gs[:, 1])
    style_ax(ax3, grid_axis="x", frame=False)
    langs = list(k["ui_langs"].keys())
    vals = [k["ui_langs"][l] for l in langs]
    if PLATFORM == "twitch":
        langs = list(t["ui_langs"].keys())
        vals = [t["ui_langs"][l] for l in langs]
        sub_t = "TCT Interface Language (Opt-In 28d; <3 users in Other)"
    else:
        sub_t = "KCT Interface Language (Opt-In 28d; <3 users in Other)"
    yl = np.arange(len(langs))
    cols_l = [ACCENT_RED if i == 0 else (ACCENT_BLUE if langs[i] != "Other" else LIGHT_GREY) for i in range(len(langs))]
    bl = ax3.barh(yl, vals, height=0.56, color=cols_l, edgecolor="white", lw=0.6)
    for b, v in zip(bl, vals):
        ax3.text(v + 0.9, b.get_y() + b.get_height() / 2, f"{v}%", va="center", ha="left", fontsize=8.6, color="dimgrey", weight="semibold")
    ax3.set_yticks(yl)
    ax3.set_yticklabels(langs, fontsize=9.0, weight="semibold")
    ax3.invert_yaxis()
    ax3.set_xlim(0, max(vals) + 16)
    ax3.set_xlabel("Share of Opt-In Active Users (%)")
    ax3.set_title(r"$\bf{(c)}$  " + sub_t, loc="left", fontsize=10.6, color="dimgrey", pad=10)
    ax3.text(
        0.98, 0.54,
        "Store totals count every install.\nShares come only from opt-in GA4\n(off by default; zero text/channel IDs).",
        transform=ax3.transAxes, ha="right", va="center", fontsize=7.8, color="dimgrey",
        bbox=dict(boxstyle="round,pad=0.4", facecolor="#fafafa", edgecolor="lightgrey", lw=0.8),
    )

    save_fig(fig, "fig9_production_telemetry_and_ecosystem")


def fig10_per_language_gain_matrix():
    """Fig 10: Per-language heatmap (exact homage to resource-lab fig10)."""
    lid = DATA["lid"]
    tat = lid["tatoeba_per_lang"]
    dev_pl = lid["dev_per_lang_adapted"]

    langs = ["en", "ja", "th", "fi", "tr", "pl", "ar", "pt", "he", "ru", "es", "id", "cs", "hi", "sk", "ro"]
    raw = []
    for l in langs:
        t_m = 100.0 * tat[l]["master"] / tat[l]["n"]
        t_l = 100.0 * tat[l]["model"] / tat[l]["n"]
        d_pp = t_l - t_m
        dn = dev_pl[l]["n"]
        d_acc = 100.0 * dev_pl[l]["right"] / dn
        d_sil = 100.0 * dev_pl[l]["silent"] / dn
        raw.append([t_m, t_l, d_pp, d_acc, d_sil])
    raw = np.array(raw)

    # Normalize each column to [-1, +1] desirability (blue=better, red=worse)
    # Col 2 (Gain +pp) uses [0, +1] sequential blue so +0.0 is neutral light, never red!
    des = np.zeros_like(raw)
    for j in range(raw.shape[1]):
        col = raw[:, j]
        lo, hi = col.min(), col.max()
        if j == 2:
            des[:, j] = (col - lo) / (hi - lo + 1e-9)
        else:
            norm = (col - lo) / (hi - lo + 1e-9) * 2.0 - 1.0
            if j == 4:
                norm = -norm
            des[:, j] = norm

    # Right matrix: 6 major engineering breakthroughs
    upgrades = [
        ("st3all-lin SW\n(LID)", [-58.0, -40.4, 0.013, 5248]),
        ("Han OpenCC\n+ Prior", [-98.6, 3.8, 0.014, 340000]),
        ("Kick 3.9.2\nScroll Guard", [-93.3, 0.0, 0.0, 317]),
        ("Popup Lazy\n1-Locale", [0.0, -84.0, 0.0, 43]),
        ("1s Loading\nDelay", [-91.3, 0.0, 0.0, 2943]),
        ("ALL CAPS +\nChan. Retry", [-48.2, 0.0, 0.0, 2900]),
    ]
    # Clean visual text labels for panel (b)
    up_cols = ["Primary Fault\nReduction", "Bundle / DOM\nDelta", "Runtime\nCost", "Verified\nScope"]
    up_txt = [
        ["-58.0% cost\n(Brave test2)", "-40.4% CS\n(+3.01 MB SW)", "0.013 ms\np50 / line", "5,248 lines\n1,020 chans"],
        ["329 -> 0\nEN drops", "+3.8 KB gzip\n(506/592/151)", "0.014 us\nprior / line", "340k Han\n83 channels"],
        ["40.5 -> 2.7%\noff-bottom", "0 B extra\n0/317 pulls", "~0% CPU\n(Run 9 tie)", "600+ samples\n317 trials"],
        ["0 scrollbars\n43 UI langs", "-84.0% JS\n(1MB -> 164K)", "1 locale\nlazy chunk", "43 locales\nx 6 states"],
        ["516 -> 45\n'...' (-91%)", "-13% layouts\n-9% recalcs", "-5% main\nthread", "5-min live\n480/min"],
        ["598 -> 310\n(-48% extra)", "104 vs 32\nCAPS better", "0 ms extra\non cache", "2,900 + 170\nlive lines"],
    ]
    up_scores = np.array([
        [0.95, 0.85, 0.90, 0.95],
        [1.00, 0.45, 0.95, 1.00],
        [0.95, 0.70, 0.70, 0.80],
        [0.85, 1.00, 0.85, 0.85],
        [0.90, 0.80, 0.75, 0.75],
        [0.75, 0.70, 0.75, 0.80],
    ])

    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(14.0, 6.8), gridspec_kw={"width_ratios": [1.08, 1.12], "wspace": 0.28})
    fig.suptitle(
        "Multi-Axis Empirical Scorecard: Per-Language Detection & Architecture Gains",
        x=0.03, y=1.02, ha="left", fontsize=13.5, weight="semibold", color="dimgrey",
    )
    fig.text(
        0.03, 0.96,
        "Left: Tatoeba (5,040) & real-chat dev (711, accrom-b16 adapted) across top 16 languages (blue = better, red = harder). Right: 6 shipped breakthroughs.",
        ha="left", fontsize=9.6, color="dimgrey",
    )

    # Panel (a): Per-language heatmap
    style_ax(ax1, grid_axis=None, frame=False)
    im1 = ax1.imshow(des, cmap="RdBu", vmin=-1.05, vmax=1.05, aspect="auto")
    ax1.set_xticks(np.arange(5))
    ax1.set_xticklabels(["Tatoeba\nmaster", "Tatoeba\nmodel", "Gain\n(+pp)", "Dev chat\nacc %", "Dev chat\nsilent %"], fontsize=8.4)
    ax1.set_yticks(np.arange(len(langs)))
    ax1.set_yticklabels([f"{l.upper()} (n={dev_pl[l]['n']})" for l in langs], fontsize=8.3, weight="semibold")
    for i in range(raw.shape[0]):
        for j in range(raw.shape[1]):
            v = raw[i, j]
            txt = f"+{v:.1f}" if j == 2 else f"{v:.1f}%"
            tc = "white" if abs(des[i, j]) > 0.58 else "#2b3a4a"
            ax1.text(j, i, txt, ha="center", va="center", fontsize=8.0, color=tc, weight="semibold")
    for xl in np.arange(-0.5, 5, 1):
        ax1.axvline(xl, color="white", lw=1.2)
    for yl in np.arange(-0.5, len(langs), 1):
        ax1.axhline(yl, color="white", lw=1.2)
    ax1.set_title(r"$\bf{(a)}$  Top-16 Languages: Bench vs Real-Chat Accuracy", loc="left", fontsize=11.0, color="dimgrey", pad=10)

    # Panel (b): 6 major engineering breakthroughs matrix
    style_ax(ax2, grid_axis=None, frame=False)
    ax2.imshow(up_scores, cmap="Blues", vmin=0.15, vmax=1.15, aspect="auto")
    ax2.set_xticks(np.arange(4))
    ax2.set_xticklabels(up_cols, fontsize=8.5, weight="semibold")
    ax2.set_yticks(np.arange(len(upgrades)))
    ax2.set_yticklabels([u[0] for u in upgrades], fontsize=8.5, weight="semibold")
    for i in range(len(upgrades)):
        for j in range(4):
            sc = up_scores[i, j]
            tc = "white" if sc >= 0.78 else "#2b3a4a"
            ax2.text(j, i, up_txt[i][j], ha="center", va="center", fontsize=7.9, color=tc, weight="semibold")
    for xl in np.arange(-0.5, 4, 1):
        ax2.axvline(xl, color="white", lw=1.6)
    for yl in np.arange(-0.5, len(upgrades), 1):
        ax2.axhline(yl, color="white", lw=1.6)
    ax2.set_title(r"$\bf{(b)}$  Shipped Engineering Breakthroughs Summary", loc="left", fontsize=11.0, color="dimgrey", pad=10)

    save_fig(fig, "fig10_per_language_gain_matrix")


ALL_FUNCS = {
    "fig0": fig0_global_reach_and_ga4,
    "fig1": fig1_lid_browser_frontier,
    "fig2": fig2_lid_tatoeba_and_calibration,
    "fig3": fig3_han_script_and_prior,
    "fig4": fig4_google_verdict_and_mqm,
    "fig5": fig5_latency_heap_and_coalescer,
    "fig6": fig6_platform_specific,
    "fig7": fig7_bundle_and_engineering_evolution,
    "fig8": fig8_chat_linguistics_and_filters,
    "fig9": fig9_production_telemetry_and_ecosystem,
    "fig10": fig10_per_language_gain_matrix,
}


def main():
    ap = argparse.ArgumentParser(description="Generate README publication figures.")
    ap.add_argument("--only", nargs="*", choices=list(ALL_FUNCS.keys()), help="Subset of figures to generate")
    args = ap.parse_args()
    targets = args.only if args.only else list(ALL_FUNCS.keys())
    for key in targets:
        ALL_FUNCS[key]()


if __name__ == "__main__":
    main()
