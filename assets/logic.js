// Generated from Main.dc.html (Claude Design). Do not edit by hand.
window.DC_REGIONS = ["<sc-for list=\"{{ tabs }}\" as=\"tb\" hint-placeholder-count=\"5\">\n<button type=\"button\" role=\"tab\" aria-selected=\"{{ tb.selected }}\" onClick=\"{{ tb.pick }}\" style=\"{{ tb.style }}\">{{ tb.label }}</button>\n</sc-for>", "<sc-for list=\"{{ tabs }}\" as=\"tb\" hint-placeholder-count=\"5\"><span style=\"{{ tb.dot }}\"></span></sc-for>"];
window.DC_COMPONENT = function (DCLogic) {

class Component extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { submitted: false, slide: 0, auto: true };
  }
  componentDidMount() {
    var self = this;
    this.timer = setInterval(function () { if (self.state.auto) self.setState({ slide: (self.state.slide + 1) % 5 }); }, 6000);
  }
  componentWillUnmount() { if (this.timer) clearInterval(this.timer); }
  renderVals() {
    var accent = this.props.accent ?? '#E3000E';
    var self = this;
    var slide = this.state.slide;
    var tabLabels = ['Ekip', 'Gözlem ve görev', 'Satıcı A', 'Eğitim mi?', 'Reçete'];
    var tabs = tabLabels.map(function (l, k) {
      var sel = k === slide;
      return {
        label: l,
        selected: sel ? 'true' : 'false',
        style: 'min-height: 36px; padding: 6px 12px; border-radius: 8px; font: 600 13px/1.2 Manrope, system-ui, sans-serif; cursor: pointer; ' + (sel ? 'border: 1px solid #252A34; background: #252A34; color: #FFFFFF;' : 'border: 1px solid #DADADA; background: #FFFFFF; color: #3E3A39;'),
        dot: 'width: ' + (sel ? '18px' : '6px') + '; height: 6px; border-radius: 3px; background: ' + (sel ? '#FF3B45' : 'rgba(255, 255, 255, 0.35)'),
        pick: function () { self.setState({ slide: k, auto: false }); }
      };
    });
    return {
      tabs: tabs,
      slideNo: slide + 1,
      vis0: slide === 0 ? 'opacity: 1; visibility: visible' : 'opacity: 0; visibility: hidden', hid0: slide === 0 ? 'false' : 'true',
      vis1: slide === 1 ? 'opacity: 1; visibility: visible' : 'opacity: 0; visibility: hidden', hid1: slide === 1 ? 'false' : 'true',
      vis2: slide === 2 ? 'opacity: 1; visibility: visible' : 'opacity: 0; visibility: hidden', hid2: slide === 2 ? 'false' : 'true',
      vis3: slide === 3 ? 'opacity: 1; visibility: visible' : 'opacity: 0; visibility: hidden', hid3: slide === 3 ? 'false' : 'true',
      vis4: slide === 4 ? 'opacity: 1; visibility: visible' : 'opacity: 0; visibility: hidden', hid4: slide === 4 ? 'false' : 'true',
      accent: accent,
      submitted: this.state.submitted,
      notSubmitted: !this.state.submitted,
      submit: function (e) { if (e && e.preventDefault) e.preventDefault(); self.setState({ submitted: true }); }
    };
  }
}

return Component;
};
