# 12 孔中音 C 调（AC）陶笛指法：资料来源与核对记录

`fingerings.ts` 里的 21 个音（A4–F6）全部来自下面这些公开资料，没有自己编的指法。这里记录每个来源读到了什么、哪些音有把握、哪些需要你用实物核对。

---

## 一、直接逐音对照的三份资料

| #   | 名称                                                        | 网址                                              | 许可 / 类型 | 读到了什么                                                                                                                                                                      |
| --- | ----------------------------------------------------------- | ------------------------------------------------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | **Play Ocarina — 12 Hole Ocarina Fingering Chart (Alto C)** | https://playocarina.com/fingering-chart/12-hole   | 教学站      | 全部 21 个音，每个音一句"按住哪些孔"的文字；升降半音沿用 STL Ocarina 手册；说明了台式 / 日式副孔位置、气息随音高增强、高音托笛方法                                              |
| 2   | **Piper's Songbook — 12-Hole Ocarina Fingering Chart**      | https://pipersongbook.com/ocarina-fingering-chart | 教学站      | 19 个音；注明与 STL 12 孔 C 调表、Pure Ocarinas、sound.jp 的表核对过；**刻意不列 D♯5 和 D♯6**，因为各家指法不同                                                                 |
| 3   | **panzi/ocarina_tabs**（GitHub）                            | https://github.com/panzi/ocarina_tabs             | SIL OFL 1.1 | `make_font.py` 的 `GLYPH_MAP`：用 1–12 号孔的闭孔集合表示 21 个半音。按自然音阶的顺次开孔推算出每个编号对应哪根手指，再逐音与 1、2 比对。**只用来核对，没有复制它的代码或图形** |

另外参考了 **Pure Ocarinas**（制笛师）的说明文字：指法体系 https://pureocarinas.com/ocarina-fingering-system 、气息曲线 https://pureocarinas.com/ocarina-breath-curves 、10 孔与 12 孔的区别 https://pureocarinas.com/differance-10-hole-12-hole-ocarina 。

---

## 二、孔位布局（已按真实布局修正数据模型）

标准 12 孔 AC 横吹陶笛 = **10 个主孔 + 2 个小副孔**：

- 正面左手（靠近吹嘴）：左小指、左无名指、左中指、左食指（食指靠近笛身中间）
- 正面右手（靠近尾端）：右食指、右中指、右无名指、右小指（食指靠近笛身中间）
- 背面：左拇指（靠吹嘴一侧）、右拇指（靠尾端一侧）
- 两个小副孔：**台式**布局（风雅 Focalink、TNG、Songbird、STL 等）分别在左中指、右中指旁，中指向前滑一点，一个指肚盖住两个孔；**部分日式**布局两个副孔都在右手

代码里 `types.ts` 的 `HoleId` 就是这 12 个：`L-pinky / L-ring / L-middle / L-index / L-sub / R-index / R-middle / R-ring / R-pinky / R-sub / L-thumb / R-thumb`。指法图 `OcarinaDiagram.tsx` 也是按这个布局画的（小圆 = 副孔）。

> 早期版本的数据模型把两个副孔错写成了"高音小孔"，并把小指孔画成了副孔。这次已改正。

---

## 三、逐音对照表

"三份一致"= Play Ocarina、Piper's Songbook、panzi/ocarina_tabs 读到的结果相同。

| 音      | 简谱（1=C） | 指法（按住的孔）                             | 对照结果                                                                                  | 状态            |
| ------- | ----------- | -------------------------------------------- | ----------------------------------------------------------------------------------------- | --------------- |
| A4      | 低音 6      | 10 主孔 + 左副孔 + 右副孔                    | 三份一致                                                                                  | verified        |
| B♭4     | 低音 ♭7     | 10 主孔 + 左副孔                             | 三份一致                                                                                  | verified        |
| B4      | 低音 7      | 10 主孔 + 右副孔                             | 三份一致                                                                                  | verified        |
| C5      | 1           | 10 主孔                                      | 三份一致                                                                                  | verified        |
| C♯5     | ♯1          | 10 主孔 − 右小指，+ 右副孔                   | 三份一致                                                                                  | verified        |
| D5      | 2           | 10 主孔 − 右小指                             | 三份一致                                                                                  | verified        |
| **D♯5** | ♯2 / ♭3     | 10 主孔 − 右无名指 − 右小指，+ 右副孔        | Play Ocarina 与 panzi 一致；Piper's Songbook 因各家不同而不列；社区另有不用副孔的交叉指法 | **needs-check** |
| E5      | 3           | 10 主孔 − 右无名指 − 右小指                  | 三份一致                                                                                  | verified        |
| F5      | 4           | 再放右中指                                   | 三份一致                                                                                  | verified        |
| F♯5     | ♯4          | 右食指、中指、小指开，右无名指按（交叉）     | 三份一致                                                                                  | verified        |
| G5      | 5           | 右手正面 4 孔全开                            | 三份一致                                                                                  | verified        |
| G♯5     | ♯5          | sol 的基础上放左无名指、按回右无名指（交叉） | 三份一致                                                                                  | verified        |
| A5      | 6           | 放左无名指                                   | 三份一致                                                                                  | verified        |
| B♭5     | ♭7          | 左拇、食、小指 + 右拇、右无名指（交叉）      | 三份一致                                                                                  | verified        |
| B5      | 7           | 左拇、食、小指 + 右拇                        | 三份一致                                                                                  | verified        |
| C6      | 高音 1      | 左拇、左小指 + 右拇                          | 三份一致                                                                                  | verified        |
| C♯6     | 高音 ♯1     | 左小指 + 右无名指 + 右拇（交叉）             | 三份一致                                                                                  | verified        |
| D6      | 高音 2      | 左小指 + 右拇                                | 三份一致                                                                                  | verified        |
| **D♯6** | 高音 ♯2     | 左小指 + 右无名指                            | Play Ocarina 与 panzi 一致；Piper's Songbook 因各家不同而不列                             | **needs-check** |
| E6      | 高音 3      | 只按左小指                                   | 三份一致（亚式体系；极少数意式笛子 E6 / F6 顺序相反）                                     | verified        |
| F6      | 高音 4      | 全开                                         | 三份一致                                                                                  | verified        |

交叉指法（F♯5、G♯5、B♭5、C♯6）的音准会随笛子不同略有变化，资料都建议配合调音器微调气息。

---

## 四、气息与超吹

- **趋势有依据**：Pure Ocarinas 的气息曲线说明——陶笛越往高音需要的气压越大，低音闭孔多、音量小、对气压敏感，要轻吹；高音气不足会偏低。
- **三档分界是估的**：资料没有给出每个半音的精确档位，`fingerings.ts` 里按 A4–D♯5 = 轻吹、E5–C♯6 = 正常、D6–F6 = 重吹划分。每支笛子不同，请以调音器为准。
- **不需要超吹**：12 孔 AC 的常规音域 A4–F6 全靠开孔面积与气息发声，所有音 `overblow: false`。

---

## 五、没有直接读到、仅供参考的资料

下面这些只看到了文字说明或页面摘要，指法图本身没能读取，所以**没有**计入核对数量：

- STL Ocarina 手册与互动页（https://www.stlocarina.com/pages/12-hole-c-major-ocarina-fingering-composer）——Play Ocarina 的升降半音来源
- Happi123 十二孔陶笛常用指法（https://www.happi123.com/12kongtaodi.html）——文字确认"全按不含副孔为 1、音域低音 6 到高音 4"
- Wikipedia: Ocarina ——声学原理

另有两个内容农场页面（fingeringchart.org、virtualinstruments.net）含明显错误，已排除。

---

## 六、需要你用实物核对的地方

1. **D♯5 和 D♯6**：对照随笛附带的指法图，并用调音器试一下哪种指法最准。
2. **副孔位置**：看看你的笛子两个小孔是不是各在一只手的中指旁。如果都在右手，低音 A、B♭、B 的指法思路相同，只是用右手按副孔。
3. **气息**：标"轻吹 / 正常 / 重吹"只是大致提示，以调音器为准。
