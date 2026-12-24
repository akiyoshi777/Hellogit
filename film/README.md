# コードで作る短編映画

映像はGLSL、文字と前景はCanvas、音楽と効果音はnumpyで生成します。素材画像、動画、録音は使いません。長さは119秒、24fps、2.39:1です。

## 作り方

```bash
cp config.example.js config.js        # 氏名と台本を書き換える
pip install numpy scipy
mkdir -p fonts && cd fonts
B=https://raw.githubusercontent.com/google/fonts/main/ofl
curl -LO $B/shipporimincho/ShipporiMincho-Medium.ttf
curl -LO $B/shipporimincho/ShipporiMincho-Bold.ttf
curl -L -o Cormorant.ttf "$B/cormorantgaramond/CormorantGaramond%5Bwght%5D.ttf"
cd ..
bash build.sh                         # out/film.mp4
```

`node render.js out/st --still 31,41` で、指定した秒の静止画だけを確認できます。

## ファイル

| ファイル | 内容 |
|---|---|
| `shaders.js` | 各シーンの絵と、光のにじみ・色調・粒子 |
| `karuta.js` / `sakura.js` | 競技かるたと、桜の通学路の場面 |
| `film.js` | 時間割、カメラ、文字、前景 |
| `score.py` | 音楽と効果音 |
| `render.js` / `build.sh` | フレーム出力 / 動画への書き出し |

字幕は `config.js` の台本にあります。個人情報を含むため、`config.js` は公開しません。
