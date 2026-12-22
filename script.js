const KEYBINDS = Object.fromEntries(
	"QWERTASDFGZXCVB"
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
				"b": { name: "bbb", index: 9 },
				"yik": { name: "yik", },
				"c": {
					name: "ccc", index: 14, tree: {
						"d": { name: "ddd", index: 16 },
					}
				},
			},
		},
	},
};

$(function () {
	setBindings();
	setBackground();
	renderPath();

	// let l = new URL(window.location.href);
	// l.searchParams.set("foo", "bar");
	// window.history.pushState({}, "", l);
});

function setBindings() {
	$(document).on("keydown", event => {
		const { code, shiftKey } = event;
		const binding = KEYBINDS[code];
		const dimension = parseInt($("#tree").css("--dimension"));

		if (!binding || binding.r >= dimension || binding.c >= dimension)
			return;

		const index = dimension * binding.r + binding.c;
		const element = $("#tree").find(".tile").eq(index);

		element.trigger($.Event("click", { shiftKey }));
	});

	$("#tree").on("click contextmenu", event => {
		console.log(event);
		console.log(event.shiftKey);

		if (event.type === "contextmenu") {
			event.preventDefault();
			var aux = true;
		}

		const source = findEventSource(event);
		if (source == null)
			return;

		// @ts-expect-error: aux might be intentionally undefined
		followLink(source, aux || event.shiftKey);
	});
}

function findEventSource(event) {
	let current = event.target;
	while (current != null) {
		if (current == event.currentTarget)
			// Clicked outside a tile
			return null;
		else if (current.classList.contains("empty"))
			return null;
		else if (current.classList.contains("tile"))
			return current;

		current = current.parentElement;
	}

	return null;
}

function followLink(tile, aux) {
	tile.style.backgroundColor = aux ? "cyan" : "green";
}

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

	const size = Math.sqrt(processed.length);
	$tree.css("--dimension", size);

	for (const node of processed) {
		if (node == null) {
			const clone = useTemplate($empty);
			fragment.appendChild(clone);
		}
		else {
			const clone = useTemplate($tile);
			populateTile(clone, node);
			fragment.appendChild(clone);
		}
	}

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

function populateTile(tile, node) {
	const $tile = $(tile);

	$tile.find(".name")
		.text(node.name ?? "noname");

	$tile.find(".icon")
		.attr("src", node.icon ?? "https://placehold.co/64?text=icon");
}
