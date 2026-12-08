
/* =========================================
   P3 - Interactive Routing Demonstration
   Network Routing & Convergence Engine
   ========================================= */

"use strict";

document.addEventListener("DOMContentLoaded", () => {

    /* =========================================
       Demonstration Scenarios
       ========================================= */

    const generations = [
        {
            generation: 1,
            event: "Initial Topology",
            nextHop: "R4",
            cost: 25,
            reachable: true,
            path: "R1 → R4 → R5 → R3",
            activeLinks: [
                "link-r1-r4",
                "link-r4-r5",
                "link-r5-r3"
            ],
            failedLinks: [],
            description:
                "The initial topology is installed. " +
                "The lowest-cost route from R1 to R3 passes " +
                "through R4 and R5, with a total cost of 25."
        },

        {
            generation: 2,
            event: "Link Failure: R4–R5",
            nextHop: "R2",
            cost: 30,
            reachable: true,
            path: "R1 → R2 → R3",
            activeLinks: [
                "link-r1-r2",
                "link-r2-r3"
            ],
            failedLinks: [
                "link-r4-r5"
            ],
            description:
                "The link between R4 and R5 fails. " +
                "The previous shortest path is no longer available. " +
                "The controller recomputes the forwarding tables " +
                "and selects the alternative route through R2."
        },

        {
            generation: 3,
            event: "Network Partition",
            nextHop: null,
            cost: null,
            reachable: false,
            path: "No available route",
            activeLinks: [],
            failedLinks: [
                "link-r4-r5",
                "link-r2-r3"
            ],
            description:
                "The link between R2 and R3 also fails. " +
                "Both paths from R1 to R3 are now interrupted. " +
                "The forwarding table explicitly identifies R3 " +
                "as an unreachable destination."
        },

        {
            generation: 4,
            event: "Partial Recovery: R4–R5",
            nextHop: "R4",
            cost: 25,
            reachable: true,
            path: "R1 → R4 → R5 → R3",
            activeLinks: [
                "link-r1-r4",
                "link-r4-r5",
                "link-r5-r3"
            ],
            failedLinks: [
                "link-r2-r3"
            ],
            description:
                "The link between R4 and R5 is restored. " +
                "Connectivity between R1 and R3 becomes available " +
                "again through R4 and R5. A new forwarding " +
                "generation reflects the recovered route."
        },

        {
            generation: 5,
            event: "Full Network Recovery",
            nextHop: "R4",
            cost: 25,
            reachable: true,
            path: "R1 → R4 → R5 → R3",
            activeLinks: [
                "link-r1-r4",
                "link-r4-r5",
                "link-r5-r3"
            ],
            failedLinks: [],
            description:
                "The link between R2 and R3 is restored. " +
                "All original links are operational again. " +
                "The route through R4 and R5 remains the " +
                "lowest-cost path from R1 to R3."
        }
    ];


    /* =========================================
       HTML Element References
       ========================================= */

    const generationSelect =
        document.getElementById("routing-generation");

    const stepDisplay =
        document.getElementById("routing-step");

    const nextHopDisplay =
        document.getElementById("routing-next-hop");

    const costDisplay =
        document.getElementById("routing-cost");

    const reachabilityDisplay =
        document.getElementById("routing-reachability");

    const eventDisplay =
        document.getElementById("routing-event");

    const pathDisplay =
        document.getElementById("routing-path");

    const descriptionDisplay =
        document.getElementById("routing-description");

    const previousButton =
        document.getElementById("routing-prev");

    const nextButton =
        document.getElementById("routing-next");

    const resetButton =
        document.getElementById("routing-reset");


    /* =========================================
       Network Link References
       ========================================= */

    const linkIds = [
        "link-r1-r2",
        "link-r2-r3",
        "link-r1-r4",
        "link-r4-r5",
        "link-r5-r3"
    ];

    const links = new Map();

    linkIds.forEach((id) => {
        links.set(id, document.getElementById(id));
    });


    /* =========================================
       Initialization Validation
       ========================================= */

    const requiredElements = [
        generationSelect,
        stepDisplay,
        nextHopDisplay,
        costDisplay,
        reachabilityDisplay,
        eventDisplay,
        pathDisplay,
        descriptionDisplay,
        previousButton,
        nextButton,
        resetButton,
        ...links.values()
    ];

    if (requiredElements.some((element) => !element)) {
        console.error(
            "Routing demonstration initialization failed: " +
            "one or more required HTML elements are missing."
        );

        return;
    }


    /* =========================================
       Demonstration State
       ========================================= */

    let currentGeneration = 0;


    /* =========================================
       Generation Selection Options
       ========================================= */

    generationSelect.replaceChildren();

    generations.forEach((scenario, index) => {
        const option = document.createElement("option");

        option.value = String(index);

        option.textContent =
            `Generation ${scenario.generation} — ${scenario.event}`;

        generationSelect.appendChild(option);
    });


    /* =========================================
       Network Link Visualization
       ========================================= */

    function updateLinks(scenario) {

        links.forEach((link, id) => {

            // Remove previous visualization states.

            link.classList.remove(
                "active",
                "failed",
                "available"
            );

            // Failed network link.

            if (scenario.failedLinks.includes(id)) {

                link.classList.add("failed");

                link.style.stroke = "#f87171";
                link.style.strokeWidth = "3";
                link.style.strokeDasharray = "8 6";

            // Link belonging to the active route.

            } else if (scenario.activeLinks.includes(id)) {

                link.classList.add("active");

                link.style.stroke = "#4ade80";
                link.style.strokeWidth = "5";
                link.style.strokeDasharray = "none";

            // Available link outside the active route.

            } else {

                link.classList.add("available");

                link.style.stroke = "#64748b";
                link.style.strokeWidth = "3";
                link.style.strokeDasharray = "none";

            }

        });

    }


    /* =========================================
       Forwarding Results
       ========================================= */

    function updateResults(scenario) {

        nextHopDisplay.textContent =
            scenario.nextHop ?? "None";

        costDisplay.textContent =
            scenario.cost === null
                ? "—"
                : String(scenario.cost);

        reachabilityDisplay.textContent =
            scenario.reachable
                ? "Reachable"
                : "Unreachable";

        reachabilityDisplay.classList.remove(
            "reachable",
            "unreachable",
            "status-reachable",
            "status-unreachable"
        );

        reachabilityDisplay.classList.add("route-status");

        if (scenario.reachable) {

            reachabilityDisplay.classList.add("reachable");
            reachabilityDisplay.style.color = "#86efac";

        } else {

            reachabilityDisplay.classList.add("unreachable");
            reachabilityDisplay.style.color = "#fca5a5";

        }

    }


    /* =========================================
       Event Explanation
       ========================================= */

    function updateExplanation(scenario) {

        eventDisplay.textContent = scenario.event;

        pathDisplay.textContent = scenario.path;

        descriptionDisplay.textContent =
            scenario.description;

        pathDisplay.style.color =
            scenario.reachable
                ? "#86efac"
                : "#fca5a5";

    }


    /* =========================================
       Navigation Controls
       ========================================= */

    function updateControls() {

        generationSelect.value =
            String(currentGeneration);

        stepDisplay.textContent =
            `Generation ${currentGeneration + 1} ` +
            `of ${generations.length}`;

        previousButton.disabled =
            currentGeneration === 0;

        nextButton.disabled =
            currentGeneration === generations.length - 1;

    }


    /* =========================================
       Render Current Generation
       ========================================= */

    function renderGeneration() {

        const scenario =
            generations[currentGeneration];

        updateLinks(scenario);

        updateResults(scenario);

        updateExplanation(scenario);

        updateControls();

    }


    /* =========================================
       Change Generation
       ========================================= */

    function setGeneration(index) {

        if (
            !Number.isInteger(index) ||
            index < 0 ||
            index >= generations.length
        ) {
            return;
        }

        currentGeneration = index;

        renderGeneration();

    }


    /* =========================================
       Event Listeners
       ========================================= */

    generationSelect.addEventListener("change", () => {

        setGeneration(
            Number(generationSelect.value)
        );

    });


    previousButton.addEventListener("click", () => {

        setGeneration(currentGeneration - 1);

    });


    nextButton.addEventListener("click", () => {

        setGeneration(currentGeneration + 1);

    });


    resetButton.addEventListener("click", () => {

        setGeneration(0);

    });


    /* =========================================
       Initial Demonstration Render
       ========================================= */

    renderGeneration();

});
