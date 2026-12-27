const SUGGESTIONS = [
    "Plan a relaxed 3-day trip around Kyrenia",
    "Which historic sites should I see in Famagusta?",
    "Suggest quiet beaches on the Karpaz peninsula",
    "Kuzey Kıbrıs'ta hangi yemekleri denemeliyim?"
];

export default function Welcome({ onPick }) {
    return (
        <section className="welcome">
            <h2>Where in North Cyprus are you heading?</h2>
            <p>
                Ask in any language. Mention your dates, budget and how you'll get around for a
                more useful answer.
            </p>
            <ul className="suggestions">
                {SUGGESTIONS.map((suggestion) => (
                    <li key={suggestion}>
                        <button type="button" onClick={() => onPick(suggestion)}>
                            {suggestion}
                        </button>
                    </li>
                ))}
            </ul>
        </section>
    );
}
