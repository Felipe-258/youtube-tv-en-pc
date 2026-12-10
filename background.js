importScripts("ua.js");

async function apply() {
  const cfg = await chrome.storage.sync.get(TVR_DEFAULTS);
  const ua = tvrBuildUA(cfg);
  await chrome.storage.local.set({ currentUA: ua });

  const remove = [
    "sec-ch-ua", "sec-ch-ua-mobile", "sec-ch-ua-platform",
    "sec-ch-ua-full-version-list", "sec-ch-ua-model", "sec-ch-ua-platform-version"
  ].map((header) => ({ header, operation: "remove" }));

  await chrome.declarativeNetRequest.updateDynamicRules({
    removeRuleIds: [1],
    addRules: [{
      id: 1,
      priority: 1,
      action: {
        type: "modifyHeaders",
        requestHeaders: [{ header: "user-agent", operation: "set", value: ua }, ...remove]
      },
      condition: {
        urlFilter: "||youtube.com/tv",
        resourceTypes: ["main_frame", "sub_frame"]
      }
    }]
  });
}

chrome.runtime.onInstalled.addListener(apply);
chrome.runtime.onStartup.addListener(apply);
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "sync") apply();
});
