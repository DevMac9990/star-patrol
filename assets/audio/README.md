# 背景音乐

原创程序作曲：星际电子巡航。由 scripts/compose-bgm.py 使用标准库合成，无第三方采样或下载音源。

重新生成：python3 scripts/compose-bgm.py --theme plane

16 小节循环，PCM WAV，22050 Hz / 16-bit / 单声道。旋律、和弦、低音、打击乐分层合成，尾音环绕到循环开头。播放器使用 38% 音量，为操作音效保留空间。
