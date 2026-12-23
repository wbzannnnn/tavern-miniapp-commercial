# HomeBar 社交酒馆 · 桌台时段预定系统

---

## 场景

顾客在小程序上：
1. 看到每张桌台可预约的时段（19:00-21:00 / 21:30-23:30）
2. 选时段、选座位 → 付门票钱 → 预定成功
3. 到店扫桌台码签到 → 倒计时开始
4. 大厅投屏实时显示各桌剩余时间

---

## 桌台类型

| 类型 | 座位数 | 门票 | 玩法 |
|------|--------|------|------|
| 德州扑克桌 | 6~9 人 | ¥88/人/2h | 发牌、叫注（纯游戏币） |
| 牛牛桌 | 5~6 人 | ¥68/人/2h | 比点数 |
| 散台 | 2~4 人 | ¥50/桌/2h | 自由品酒 |

---

## 时段管理

后台可配置每张桌的时段：

```
A桌（德州扑克）
  时段1: 19:00 - 21:00  ¥88/座  ［开售］
  时段2: 21:30 - 23:30  ¥88/座  ［开售］
  时段3: 00:00 - 02:00  ¥98/座  ［开售］
```

---

## 预定流程

```
小程序选桌台 → 选时段 → 选座位 → 付门票 → 预定成功
                                         ↓
                               到店扫桌台码签到
                                         ↓
                             投屏大屏显示倒计时
                                         ↓
                         剩余15分钟提醒续时
                                         ↓
                           到点自动清台
```

---

## 数据改动

`tavern_table` 加：
- `table_type`（normal/poker/ox）桌台形态
- `capacity` 座位数

新增 `tavern_table_session`（时段）：
```
table_id, session_name, start_time, end_time, price, status(open/sold/full)
```

新增 `tavern_reservation`（预定）：
```
session_id, table_id, seat_no, member_id, status(pending/paid/checked/timeout/done),
ticket_price, check_in_at, end_at
```

---

## 新增接口（7个）

| 方法 | 路径 | 功能 |
|------|------|------|
| GET | /app/tables/{id}/sessions | 顾客看可预定时段 |
| POST | /app/reservations | 提交预定 |
| POST | /app/reservations/{id}/pay | 付门票 |
| POST | /app/reservations/{id}/check-in | 到店签到 |
| GET | /admin/tables/timer-board | 投屏数据 |
| POST | /admin/reservations/{id}/extend | 续时 |
| POST | /admin/reservations/{id}/clear | 清台 |

---

## 投屏

和之前方案一样 —— `display.html` 大屏页，5 秒刷新，绿色/黄色/红色倒计时条。

---

## 工作量

| 模块 | 时间 |
|------|------|
| 桌台时段表 + 预定表 | 0.5 天 |
| 后端预定接口 | 1.5 天 |
| 投屏数据接口 + 页面 | 1.5 天 |
| 后台时段配置 + 签到管理 | 1 天 |
| 小程序预定页 + 签到页 | 2 天 |

**总计约 6.5 天**
