function getKeyFromUrl(url) {
	try {
		const u = new URL(url);
		return `${u.origin}${u.pathname}`;
	} catch (e) {
		return url;
	}
}

async function getActiveTabUrl() {
	const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
	if (!tabs || !tabs.length) return null;
	return tabs[0].url || null;
}

async function loadMemo() {
	const url = await getActiveTabUrl();
	if (!url) return;
	const key = getKeyFromUrl(url);
	const data = await chrome.storage.local.get([key]);
	const memo = data[key] || "";
	const textarea = document.getElementById("memoText");
	textarea.value = memo;
	textarea.dataset.memoKey = key;
}

async function saveMemo() {
	const textarea = document.getElementById("memoText");
	const key = textarea.dataset.memoKey;
	if (!key) return;
	const value = textarea.value;
	await chrome.storage.local.set({ [key]: value });
	showStatus("保存しました");
}

let statusTimeout = null;
function showStatus(message) {
	const el = document.getElementById("status");
	el.textContent = message;
	if (statusTimeout) clearTimeout(statusTimeout);
	statusTimeout = setTimeout(() => {
		el.textContent = "";
	}, 2000);
}

window.addEventListener("DOMContentLoaded", () => {
	loadMemo();
	document.getElementById("saveBtn").addEventListener("click", () => {
		saveMemo();
	});
});