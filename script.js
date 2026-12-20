$(function () {
	setBackground();
});

function setBackground() {
	let id = Math.floor(Math.random() * 12);
	let url = `backgrounds/${String(id).padStart(3, "0")}.jpg`;
	$("body").css("background-image", `url("${url}")`);
}
