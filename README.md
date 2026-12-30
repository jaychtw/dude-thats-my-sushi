# Dude, That's My Sushi!

*Get your hands off my sushi!*

Eight dishes. One order. You have 90 seconds to reach VIP Booth 4 with your topping still fresh. Race from the izakaya counter through the tea room, hot kitchen, express line and night terrace before the last sprint to the booth.

![The salmon plate boosts through a turn alongside four rivals, with a miniature train overhead.](art/racing.jpg)

## Play

Open **index.html** in a WebGL browser, pick your plate and select **Roll Out!** The belt takes care of forward movement. Click and drag the featured dish to inspect it. Select **?** for instructions. On the plate selection and pause screens, **EN**, **繁** and **日** switch between English, Traditional Chinese and Japanese. Your choice is saved on this device. Japanese browsers start in Japanese on a first visit. [Play in Japanese](https://jollychubbystudio.com/dude-thats-my-sushi/?lang=ja) to open the game in Japanese without replacing a saved preference.

![Choose a plate at the counter and compare speed, balance, weight and wasabi capacity.](art/choose.jpg)

| Plate | Advantage |
| --- | --- |
| Salmon nigiri | An easy balance of grip, speed and durability |
| Tamago | The quickest steering and steadiest topping |
| Ikura gunkan | The longest wasabi boost |
| Tempura roll | The most protection in a collision |
| Tuna nigiri | The fastest cruising speed |

The other three racers carry cucumber maki, shrimp nigiri and glazed eel.

| Action | Keyboard |
| --- | --- |
| Select a plate | Left and right or 1–5 |
| Start or retry | Enter |
| Steer | Left and right or A and D |
| Jump | Up or W |
| Brake | Down or S |
| Wasabi boost | Hold Space or Shift |
| Pause or resume | Escape or P |
| Sound | M |
| Full screen where supported | F |

Touch devices have separate controls for steering and actions. The game pauses on focus loss. It respects reduced motion settings and stores language, sound and your high score locally.

## Deliver the order

Follow another plate to recharge wasabi, then boost through the pack. Green arrows refill the gauge and give you a burst of speed. Orange ramps launch a spin jump. Jump tea cups and soy spills, but steer around the red circles where chopsticks are about to strike. Braking can buy time for a gap.

Quick direction changes make toppings sway and reduce grip. Pink pickled ginger restores balance and up to 15 points of freshness. A successful delivery scores 500 points per place above ninth, 36 per freshness point and 80 per second remaining. Spoiled or late orders score zero.

## 壽司上菜囉！

選一盤壽司，在 90 秒內搶先送達 VIP 4 號桌。左右鍵轉向，上鍵跳躍，下鍵煞車，按住空白鍵使用山葵加速。手機可直接使用觸控按鈕。

跟在對手後方補充山葵，趁直線路段加速超車。綠色箭頭能加速，橘色跳台會讓壽司盤旋轉騰空。跳過茶杯和醬油漬，看到紅圈要閃開筷子。粉紅薑片能恢復平衡與新鮮度。名次、新鮮度和剩餘時間都會計入分數。

## おい、それ俺の寿司だぞ！

好きなお皿を選んで、90秒以内に新鮮なままVIP席の4番卓へ届けよう！ 左右キーで移動、上キーでジャンプ、下キーでブレーキ。スペースキーを押し続けると、わさびブーストで一気に加速。スマホでは画面下のボタンで操作できます。

前のお皿にぴったりついてわさびを補充し、直線で追い抜こう。湯のみとしょうゆはジャンプでかわして、赤い丸が見えたらお箸に注意！ ピンクのガリを取ると鮮度とバランスが回復します。順位、鮮度、残り時間でスコアが決まります。

## Build and checks

With Node.js 20 or newer, run the following commands in the project directory.

```sh
node tools/pack.cjs
node --test tests/*.test.cjs
```

The first command produces **Dude-Thats-My-Sushi.html**, a self-contained offline game. The tests exercise race physics at 120 Hz, AI competition, scoring, collisions, boosts, controls, local settings and packaging. The browser smoke test additionally uses Playwright Core and Google Chrome.

Three.js r128 is distributed under MIT. Barlow Condensed and Space Grotesk use the SIL Open Font License. License texts are in vendor and the portable build. The two previews above are offscreen renders of the game. The title and counter background are original AI-generated art. Plate models, restaurant geometry, conveyor reflections, effects and music are generated at runtime. The game uses the input and packaging framework from Jolly Chubby Studio’s *Dude, Where’s My Bag?*.
