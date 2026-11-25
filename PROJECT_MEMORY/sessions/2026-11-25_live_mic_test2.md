# 2026-11-25 live mic test 2 (g85e)

Correction to the previous note: the music had not stopped. The audio fft read zero in my livek.py pass because silent replays had just been feeding the cart UDP test audio; replay and live mic do not mix in one pass.

live2 (100 s, EDM from onboard speakers, Auto): 14.2 fps, luminance mean 30.6, still fraction 0.083. Heard onsets 68 (only fft samples above zero counted); matrix followed 63 percent at 34 ms median, UV 94 percent. bpm estimates 82 to 146 (tempo lock unstable on live mic).
Two dark spans, 3.8 s at +46.4 and 4.7 s at +54.1, both on kernel 10, with the fft reading near zero in 73 to 81 percent of polls (mean 1): the cart heard near silence, so the display faded dark. Either the track had breakdowns or the mic path drops out (AR squelch 3, AGC off, gain 20). Not yet resolved; needs a recording of the room audio against the fft, or a mic level trace. Decision pending whether silence should show a dim idle look instead of black.
Scripts: work/matrix_tuning/g75/live.py, analyze_live.py. Cart left on all off.
