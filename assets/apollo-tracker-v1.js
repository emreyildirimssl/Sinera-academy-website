// Apollo website visitor tracking (company-level). Loaded from <head> on each tracked page.
// Tracker id is team-wide; the domain is registered in Apollo > Website Visitors.
(function () {
  var n = Math.random().toString(36).substring(7);
  var o = document.createElement("script");
  o.src = "https://assets.apollo.io/micro/website-tracker/tracker.iife.js?nocache=" + n;
  o.async = true;
  o.defer = true;
  o.onload = function () {
    window.trackingFunctions.onLoad({ appId: "6aea03a237d5c7000c2c12e8" });
  };
  document.head.appendChild(o);
})();
