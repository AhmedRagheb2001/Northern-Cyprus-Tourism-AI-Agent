// The model writes <br> inside table cells. Turn only that tag into a real
// line break; any other HTML in a reply stays as harmless plain text.
export default function remarkLineBreaks() {
    return function visit(node) {
        if (node.type === "html" && /^<br\s*\/?>$/i.test(node.value.trim())) {
            node.type = "break";
            delete node.value;
        }
        node.children?.forEach(visit);
    };
}
