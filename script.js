const KEYBINDS = Object.fromEntries(
	"QWERTYASDFGZXCVB"
		.split("")
		.map((k, i) => [`Key${k}`, { r: Math.floor(i / 5), c: i % 5 }])
);

/**
 * Node := {
 *   index: number,
 *   name: string,
 *   icon: string (url),
 *   link: string (url),
 *   tree: {
 *     [id]: Node,
 *     ...
 *   },
 * }
 */

const TEMP = {
	tree: {
		"test": {
			index: 8,
			name: "Test!",
			tree: {
				"bar": { name: "bar", },
				"foo": { name: "foo", },
				"baz": { name: "baz", },
				"qux": { name: "qux", },
				"a": { name: "aaa", index: 2 },
				"b": { name: "bbb", index: 8 },
				"yik": { name: "yik", },
			},
		},
	},
};

$(function () {
	setBackground();
	renderPath();

	$(document).on("click", () => {
		let l = new URL(window.location.href);
		l.searchParams.set("foo", "bar");
		window.history.pushState({}, "", l);
	});
});

function setBackground() {
	const id = Math.floor(Math.random() * 12);
	const url = `backgrounds/${String(id).padStart(3, "0")}.jpg`;
	$("body").css("background-image", `url("${url}")`);
}

function renderPath() {
	const url = new URL(window.location.href);
	const path = (url.searchParams.get("path") || "/").split("/").filter(Boolean);

	const tree = extractTree(TEMP.tree, path);
	console.log(JSON.stringify(tree, null, 2));
	renderTree(tree);
}

function extractTree(root, path) {
	let tree = root;

	for (const p of path) {
		tree = tree[p]?.tree;

		if (tree == null)
			return null;
	}

	if (Object.keys(tree).length === 0)
		return null;

	return tree;
}

function renderTree(tree) {
	const $tree = $("#tree");
	$tree.empty();

	if (!tree) {
		$("body").attr("data-valid", "false");
		return;
	}

	const $tile = $("#tile");
	const $empty = $("#tile-empty");

	const processed = serializeNodes(tree);
	const fragment = document.createDocumentFragment();

	for (const node of processed) {
		if (node == null) {
			const clone = useTemplate($empty);
			fragment.appendChild(clone);
		}
		else {
			const clone = useTemplate($tile);
			$(clone).find(".tile").text(node.name ?? "noname");
			fragment.appendChild(clone);
		}
	}

	const axis = `repeat(${Math.sqrt(processed.length)}, var(--box-size))`;
	$tree.css("grid-template", `${axis} / ${axis}`);
	$tree.append(fragment);
	$("body").attr("data-valid", "true");
}

function serializeNodes(tree) {
	let processed = [];
	let largestIndex = -1;

	for (const [, node] of Object.entries(tree)) {
		if (node.index == null)
			continue;

		processed[node.index] = node;
		if (node.index > largestIndex)
			largestIndex = node.index;
	}

	let nextFree = 0;

	for (const [, node] of Object.entries(tree)) {
		if (node.index != null)
			continue;

		while (processed[nextFree] != null)
			nextFree++;
		processed[nextFree] = node;
	}

	largestIndex = Math.max(largestIndex, nextFree - 1);
	processed.length = Math.pow(Math.ceil(Math.sqrt(largestIndex + 1)), 2);
	console.log("Serialized nodes:", processed);

	return processed;
}

function useTemplate($template) {
	const content = $template.prop("content");
	return document.importNode(content, true);
}
