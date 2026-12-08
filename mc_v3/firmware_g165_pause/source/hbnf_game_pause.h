#pragma once
namespace hbnf {
// Shared pause state used by the Elite game HTTP route and render loop.
// Callers serialize mutations with hbnfGameMux.
class PauseState {
 public:
  bool paused() const { return paused_; }
  bool set(bool value) { const bool changed = paused_ != value; paused_ = value; return changed; }
  bool toggle() { return set(!paused_); }
  void reset() { paused_ = false; }
 private:
  bool paused_ = false;
};
}
