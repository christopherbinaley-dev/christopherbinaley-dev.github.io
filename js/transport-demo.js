
/* =========================================
   P2 - Interactive Transport Demonstrations
   Reliable UDP File Transfer Engine
   ========================================= */

"use strict";

document.addEventListener("DOMContentLoaded", () => {

    /* =========================================
       Shared Utility Functions
       ========================================= */

    const get = (id) => document.getElementById(id);

    function clamp(value, minimum, maximum) {
        return Math.min(maximum, Math.max(minimum, value));
    }

    function renderSegments(container, states) {

        container.replaceChildren();

        states.forEach((state, index) => {

            const segment = document.createElement("div");

            segment.className = `segment ${state}`;
            segment.textContent = String(index);

            segment.title =
                `Segment ${index}: ${state}`;

            segment.setAttribute(
                "aria-label",
                `Segment ${index}: ${state}`
            );

            container.appendChild(segment);

        });

    }


    /* =========================================
       Demonstration 1
       Sliding-Window Transmission
       ========================================= */

    function initializeSlidingWindow() {

        const ackInput = get("window-ack");
        const sizeInput = get("window-size");
        const sizeValue = get("window-size-value");

        const segmentContainer = get("window-segments");

        const baseDisplay = get("window-base");
        const nextDisplay = get("window-next");
        const outstandingDisplay = get("window-outstanding");

        const description = get("window-description");
        const resetButton = get("window-reset");

        const required = [
            ackInput,
            sizeInput,
            sizeValue,
            segmentContainer,
            baseDisplay,
            nextDisplay,
            outstandingDisplay,
            description,
            resetButton
        ];

        if (required.some((element) => !element)) {

            console.error(
                "Sliding-window demonstration: " +
                "required HTML elements are missing."
            );

            return;

        }

        const totalSegments = 12;
        const defaultWindow = 4;
        const defaultAck = -1;

        ackInput.replaceChildren();

        for (let ack = -1; ack < totalSegments; ack++) {

            const option = document.createElement("option");

            option.value = String(ack);

            option.textContent =
                ack === -1
                    ? "ACK -1 — No segments acknowledged"
                    : `ACK ${ack}`;

            ackInput.appendChild(option);

        }

        sizeInput.min = "1";
        sizeInput.max = "8";
        sizeInput.step = "1";


        /* Update Sliding-Window State */

        function updateWindow() {

            const ack = clamp(
                Number(ackInput.value),
                -1,
                totalSegments - 1
            );

            const windowSize = clamp(
                Number(sizeInput.value),
                1,
                8
            );

            const base = ack + 1;

            const nextSequence = Math.min(
                totalSegments,
                base + windowSize
            );

            const outstanding =
                nextSequence - base;

            const states = [];

            for (let seq = 0; seq < totalSegments; seq++) {

                if (seq < base) {

                    states.push("acknowledged");

                } else if (seq < nextSequence) {

                    states.push("outstanding");

                } else {

                    states.push("unsent");

                }

            }

            renderSegments(segmentContainer, states);

            sizeValue.textContent =
                String(windowSize);

            baseDisplay.textContent =
                String(base);

            nextDisplay.textContent =
                String(nextSequence);

            outstandingDisplay.textContent =
                String(outstanding);


            /* Explain Current Sender State */

            if (base === totalSegments) {

                description.textContent =
                    "All 12 segments have been acknowledged. " +
                    "No outstanding segments remain, and " +
                    "the data transfer is complete.";

            } else if (ack === -1) {

                description.textContent =
                    `No segments have been acknowledged. ` +
                    `The sender fills its effective window ` +
                    `with ${outstanding} outstanding segments. ` +
                    `The oldest unacknowledged segment is ${base}.`;

            } else {

                description.textContent =
                    `Cumulative ACK ${ack} confirms delivery ` +
                    `of segments 0 through ${ack}. ` +
                    `The sender advances its base to ${base} ` +
                    `and fills the available window space. ` +
                    `${outstanding} segments remain outstanding. ` +
                    `The next sequence boundary is ${nextSequence}.`;

            }

        }


        /* Reset Sliding-Window Demonstration */

        function resetWindow() {

            ackInput.value = String(defaultAck);

            sizeInput.value = String(defaultWindow);

            updateWindow();

        }


        /* Sliding-Window Event Listeners */

        ackInput.addEventListener(
            "change",
            updateWindow
        );

        sizeInput.addEventListener(
            "input",
            updateWindow
        );

        resetButton.addEventListener(
            "click",
            resetWindow
        );

        resetWindow();

    }


    /* =========================================
       Demonstration 2
       Packet-Loss Recovery
       ========================================= */

    function initializeLossRecovery() {

        const modeSelect = get("loss-mode");

        const stepDisplay = get("loss-step");
        const eventDisplay = get("loss-event");

        const segmentContainer = get("loss-segments");

        const cwndDisplay = get("loss-cwnd");
        const duplicatesDisplay = get("loss-duplicates");
        const rtoDisplay = get("loss-rto");

        const actionDisplay = get("loss-action");
        const descriptionDisplay = get("loss-description");

        const previousButton = get("loss-prev");
        const nextButton = get("loss-next");
        const resetButton = get("loss-reset");

        const required = [
            modeSelect,
            stepDisplay,
            eventDisplay,
            segmentContainer,
            cwndDisplay,
            duplicatesDisplay,
            rtoDisplay,
            actionDisplay,
            descriptionDisplay,
            previousButton,
            nextButton,
            resetButton
        ];

        if (required.some((element) => !element)) {

            console.error(
                "Loss-recovery demonstration: " +
                "required HTML elements are missing."
            );

            return;

        }


        /* =========================================
           Illustrative Timeout Recovery Scenario
           ========================================= */

        const timeoutScenario = [

            {
                event: "Initial Transmission",

                states: [
                    "acknowledged",
                    "outstanding",
                    "outstanding",
                    "unsent",
                    "unsent",
                    "unsent"
                ],

                cwnd: 2,
                duplicates: 0,
                rto: 200,

                action: "Send segments 1 and 2",

                description:
                    "Segment 0 has already been acknowledged. " +
                    "The sender transmits segments 1 and 2 " +
                    "using a congestion window of two segments."
            },

            {
                event: "Packet Loss",

                states: [
                    "acknowledged",
                    "lost",
                    "outstanding",
                    "unsent",
                    "unsent",
                    "unsent"
                ],

                cwnd: 2,
                duplicates: 1,
                rto: 200,

                action: "Wait for acknowledgment",

                description:
                    "Segment 1 is lost. Segment 2 arrives " +
                    "out of order and is discarded by the " +
                    "Go-Back-N receiver. A duplicate ACK 0 " +
                    "does not advance the sender's base."
            },

            {
                event: "Retransmission Timeout",

                states: [
                    "acknowledged",
                    "lost",
                    "outstanding",
                    "unsent",
                    "unsent",
                    "unsent"
                ],

                cwnd: 1,
                duplicates: 0,
                rto: 400,

                action: "Reduce congestion window and back off RTO",

                description:
                    "The retransmission timer expires. " +
                    "The sender resets its congestion window " +
                    "to one segment, clears duplicate ACK state, " +
                    "and doubles its retransmission timeout."
            },

            {
                event: "Go-Back-N Retransmission",

                states: [
                    "acknowledged",
                    "retransmitted",
                    "retransmitted",
                    "unsent",
                    "unsent",
                    "unsent"
                ],

                cwnd: 1,
                duplicates: 0,
                rto: 400,

                action: "Retransmit segments 1 and 2",

                description:
                    "The sender retransmits every outstanding " +
                    "segment in sequence order. The existing " +
                    "flight may temporarily exceed the reduced " +
                    "congestion window. No new segments are " +
                    "sent until window space becomes available."
            },

            {
                event: "Recovery Acknowledgment",

                states: [
                    "acknowledged",
                    "acknowledged",
                    "acknowledged",
                    "unsent",
                    "unsent",
                    "unsent"
                ],

                cwnd: 2,
                duplicates: 0,
                rto: 400,

                action: "Advance the sender base",

                description:
                    "Acknowledgment progress confirms recovery " +
                    "of the outstanding segments. The sender " +
                    "can resume transmission. Karn's algorithm " +
                    "excludes ambiguous RTT samples from " +
                    "retransmitted segments."
            }

        ];


        /* =========================================
           Illustrative Fast Retransmit Scenario
           ========================================= */

        const fastScenario = [

            {
                event: "Initial Transmission",

                states: [
                    "acknowledged",
                    "outstanding",
                    "outstanding",
                    "outstanding",
                    "outstanding",
                    "unsent"
                ],

                cwnd: 4,
                duplicates: 0,
                rto: 200,

                action: "Send segments 1 through 4",

                description:
                    "Segment 0 has been acknowledged. " +
                    "The sender transmits four additional " +
                    "segments using its congestion window."
            },

            {
                event: "First Duplicate ACK",

                states: [
                    "acknowledged",
                    "lost",
                    "outstanding",
                    "outstanding",
                    "outstanding",
                    "unsent"
                ],

                cwnd: 4,
                duplicates: 1,
                rto: 200,

                action: "Record duplicate ACK 0",

                description:
                    "Segment 1 is lost. Segment 2 arrives " +
                    "out of order, causing the receiver to " +
                    "repeat ACK 0."
            },

            {
                event: "Second Duplicate ACK",

                states: [
                    "acknowledged",
                    "lost",
                    "outstanding",
                    "outstanding",
                    "outstanding",
                    "unsent"
                ],

                cwnd: 4,
                duplicates: 2,
                rto: 200,

                action: "Continue tracking duplicate acknowledgments",

                description:
                    "Segment 3 also arrives out of order. " +
                    "The receiver repeats ACK 0 again. " +
                    "The sender records a second duplicate ACK."
            },

            {
                event: "Third Duplicate ACK",

                states: [
                    "acknowledged",
                    "lost",
                    "outstanding",
                    "outstanding",
                    "outstanding",
                    "unsent"
                ],

                cwnd: 2,
                duplicates: 3,
                rto: 200,

                action: "Trigger fast retransmission",

                description:
                    "Segment 4 produces the third qualifying " +
                    "duplicate ACK. The sender detects likely " +
                    "packet loss before the retransmission " +
                    "timer expires and reduces its congestion window."
            },

            {
                event: "Fast Retransmission",

                states: [
                    "acknowledged",
                    "retransmitted",
                    "outstanding",
                    "outstanding",
                    "outstanding",
                    "unsent"
                ],

                cwnd: 2,
                duplicates: 3,
                rto: 200,

                action: "Retransmit segment 1 only",

                description:
                    "The sender immediately retransmits the " +
                    "oldest unacknowledged segment and restarts " +
                    "its timer without doubling the RTO. " +
                    "A per-base safeguard prevents repeated " +
                    "fast retransmissions of the same segment."
            },

            {
                event: "Acknowledgment Progress",

                states: [
                    "acknowledged",
                    "acknowledged",
                    "outstanding",
                    "outstanding",
                    "outstanding",
                    "unsent"
                ],

                cwnd: 2,
                duplicates: 0,
                rto: 200,

                action: "Advance base to segment 2",

                description:
                    "The receiver acknowledges segment 1. " +
                    "The sender advances its base and clears " +
                    "duplicate acknowledgment tracking. " +
                    "Because the receiver discarded later " +
                    "out-of-order segments, additional timeout " +
                    "recovery may still be necessary."
            }

        ];


        /* Demonstration State */

        let currentStep = 0;

        modeSelect.replaceChildren();

        const timeoutOption =
            document.createElement("option");

        timeoutOption.value = "timeout";

        timeoutOption.textContent =
            "Timeout-based Go-Back-N recovery";

        modeSelect.appendChild(timeoutOption);

        const fastOption =
            document.createElement("option");

        fastOption.value = "fast";

        fastOption.textContent =
            "Fast retransmission";

        modeSelect.appendChild(fastOption);


        /* Select Current Recovery Scenario */

        function getScenario() {

            return modeSelect.value === "fast"
                ? fastScenario
                : timeoutScenario;

        }


        /* Render Current Recovery Step */

        function renderRecovery() {

            const scenario = getScenario();

            currentStep = clamp(
                currentStep,
                0,
                scenario.length - 1
            );

            const state = scenario[currentStep];

            renderSegments(
                segmentContainer,
                state.states
            );

            stepDisplay.textContent =
                `Step ${currentStep + 1} of ${scenario.length}`;

            eventDisplay.textContent =
                state.event;

            cwndDisplay.textContent =
                String(state.cwnd);

            duplicatesDisplay.textContent =
                String(state.duplicates);

            rtoDisplay.textContent =
                `${state.rto} ms`;

            actionDisplay.textContent =
                state.action;

            descriptionDisplay.textContent =
                state.description;

            previousButton.disabled =
                currentStep === 0;

            nextButton.disabled =
                currentStep === scenario.length - 1;

        }


        /* Recovery Navigation */

        previousButton.addEventListener("click", () => {

            currentStep--;

            renderRecovery();

        });

        nextButton.addEventListener("click", () => {

            currentStep++;

            renderRecovery();

        });

        modeSelect.addEventListener("change", () => {

            currentStep = 0;

            renderRecovery();

        });

        resetButton.addEventListener("click", () => {

            currentStep = 0;

            renderRecovery();

        });


        /* Initial Recovery Render */

        modeSelect.value = "timeout";

        renderRecovery();

    }


    /* =========================================
       Demonstration 3
       Adaptive Retransmission Timing
       ========================================= */

    function initializeRtoCalculator() {

        const sampleInput = get("rtt-sample");

        const sampleValue = get("rtt-sample-value");

        const estimateDisplay = get("rto-estimate");

        const deviationDisplay = get("rto-deviation");

        const resultDisplay = get("rto-result");

        const backoffDisplay = get("rto-backoff");

        const descriptionDisplay = get("rto-description");

        const resetButton = get("rto-reset");

        const required = [
            sampleInput,
            sampleValue,
            estimateDisplay,
            deviationDisplay,
            resultDisplay,
            backoffDisplay,
            descriptionDisplay,
            resetButton
        ];

        if (required.some((element) => !element)) {

            console.error(
                "RTO demonstration: " +
                "required HTML elements are missing."
            );

            return;

        }


        /* RTT Estimation Parameters */

        const previousEstimate = 100;
        const previousDeviation = 20;

        const alpha = 0.125;
        const beta = 0.25;

        const minimumRto = 100;
        const maximumRto = 60000;

        const defaultSample = 150;

        sampleInput.min = "20";
        sampleInput.max = "500";
        sampleInput.step = "10";


        /* Calculate Updated Retransmission Timeout */

        function updateRto() {

            const sample = clamp(
                Number(sampleInput.value),
                20,
                500
            );

            // Measure error against the previous estimate.

            const error = Math.abs(
                sample - previousEstimate
            );


            // Update RTT deviation.

            const deviation =
                (1 - beta) * previousDeviation +
                beta * error;


            // Update estimated RTT.

            const estimate =
                (1 - alpha) * previousEstimate +
                alpha * sample;


            // Calculate bounded retransmission timeout.

            const rawRto =
                estimate + 4 * deviation;

            const rto = clamp(
                rawRto,
                minimumRto,
                maximumRto
            );


            // Exponential backoff following a timeout.

            const backedOffRto = Math.min(
                maximumRto,
                rto * 2
            );


            /* Update Displayed Results */

            sampleValue.textContent =
                `${sample} ms`;

            estimateDisplay.textContent =
                `${estimate.toFixed(1)} ms`;

            deviationDisplay.textContent =
                `${deviation.toFixed(1)} ms`;

            resultDisplay.textContent =
                `${rto.toFixed(1)} ms`;

            backoffDisplay.textContent =
                `${backedOffRto.toFixed(1)} ms`;


            /* Explain Updated Timing */

            descriptionDisplay.textContent =
                `Using a previous estimated RTT of 100 ms ` +
                `and deviation of 20 ms, the new RTT sample ` +
                `of ${sample} ms produces an updated estimate ` +
                `of ${estimate.toFixed(1)} ms and deviation ` +
                `of ${deviation.toFixed(1)} ms. ` +
                `The resulting retransmission timeout is ` +
                `${rto.toFixed(1)} ms. If a timeout occurs, ` +
                `exponential backoff increases it to ` +
                `${backedOffRto.toFixed(1)} ms. ` +
                `Each calculation starts from the same ` +
                `illustrative previous RTT values.`;

        }


        /* Reset Timing Demonstration */

        function resetRto() {

            sampleInput.value =
                String(defaultSample);

            updateRto();

        }


        /* Timing Event Listeners */

        sampleInput.addEventListener(
            "input",
            updateRto
        );

        resetButton.addEventListener(
            "click",
            resetRto
        );


        /* Initial Timing Render */

        resetRto();

    }


    /* =========================================
       Initialize All Demonstrations
       ========================================= */

    initializeSlidingWindow();

    initializeLossRecovery();

    initializeRtoCalculator();

});
