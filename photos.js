/*  ART'S RAILROAD: the words.
    Change anything between the quotes, save, and reload the page.
    Delete a line to drop a photo; move lines to change the order.  */
window.ART = {
  title: "Art’s Railroad",
  dedication: "A Christmas gift in 1952, when he was 10. Still running at 84.",

  // What the townsfolk say when a train goes by. They take turns through their lines.
  // Add, change or delete any line. Delete everything between talk: [ and ], to make them all hush.
  talk: [
    { who: "priest",      lines: ["Howdy Art, I expect to see you Sunday!", "Art! Sunday. Nine o’clock. The train can wait!", "Bless this train, and whoever wired it."] },
    { who: "loader",      lines: ["Art invented me! Wind one way, and I unload AND drop a log.", "I’m the most under-appreciated machine in town.", "No reverse needed. Genius, Art!"] },
    { who: "farmer",      lines: ["Art! You’re spooking the cows again!", "Need a tow, Art?"] },
    { who: "cows",        lines: ["Moooove it, Art!", "Moo. (That means faster.)"] },
    { who: "dog",         lines: ["Woof! One of these days I’m gonna catch it!", "Woof! If it weren’t for this chain, Art…"] },
    { who: "boatdog",     lines: ["Shhh, Art! You’re scaring the fish!", "All aboard! No? Just me?"] },
    { who: "rooster",     lines: ["Cock-a-doodle-CHOO-CHOO!"] },
    { who: "fairies",     lines: ["We granted you one wish, Art. You asked for more track.", "It isn’t magic, Art. It’s 40 watts."] },
    { who: "carolers",    lines: ["♪ Fa la la la la, here comes the Lionel! ♪", "♪ Jingle bells, something smells, Art’s transformer’s hot! ♪"] },
    { who: "watchman",    lines: ["Stop, look and listen! Oh. It’s just Art.", "Right on time, Art. For once."] },
    { who: "bridge",      lines: ["Bridge inspected by: nobody.", "Engineered by Art. Good luck!"] },
    { who: "wool",        lines: ["Knit one, purl two… DUCK!"] },
    { who: "skiers",      lines: ["Ho ho WHOOOOA!", "Who puts a ski hill next to a railroad, Art?"] },
    { who: "toystore",    lines: ["Best customer since you were 12, Art!", "Sorry, Art, we’re all out of trains. You have them."] },
    { who: "emporium",    lines: ["Three toy stores in one town? Whose idea was this, Art?"] },
    { who: "mushroom",    lines: ["Don’t mind me. Just a giant mushroom."] },
    { who: "picnic",      lines: ["Hold on to your sandwiches!", "Art! You’re late for lunch!"] },
    { who: "bluehouse",   lines: ["ART! Some of us are trying to sleep!"] },                    // evening only
    { who: "transformer", lines: ["Easy, Art! 30 minutes MAX!", "Is that smoke? That’s smoke, Art."] }, // when a throttle is wide open
  ],

  photos: [
    { chapter: "The whole railroad", file: "IMG_3095", caption: "Art’s railroad, wall to wall, under the lanterns." },
    { chapter: "The whole railroad", file: "IMG_3096", caption: "The other side: two loops of American Flyer track, with a Lionel circle in the middle." },
    { chapter: "The whole railroad", file: "IMG_3047", caption: "Someone is always rearranging the town." },
    { chapter: "The whole railroad", file: "IMG_3049", caption: "The farm yard, the cotton ski hill and the freight yard beyond." },

    { chapter: "The trains", file: "IMG_3062", caption: "Lionel 1689E, a streamlined steam engine from before the war." },
    { chapter: "The trains", file: "IMG_3061", caption: "Head-on: red marker lamps, brass trim and the Lionel “L” on the nose." },
    { chapter: "The trains", file: "IMG_3063", caption: "Lionel Lines 1693, the observation car, bringing up the rear." },
    { chapter: "The trains", file: "IMG_3064", caption: "Her sister coach, 1692. The scratches were earned." },
    { chapter: "The trains", file: "IMG_3065", caption: "American Flyer 372, Union Pacific. “Built by Gilbert,” 1955 to 1957, when Art was in his early teens." },
    { chapter: "The trains", file: "IMG_3067", caption: "Searchlight car 934." },
    { chapter: "The trains", file: "IMG_3068", caption: "Work caboose 945, toolbox and all." },
    { chapter: "The trains", file: "IMG_3069", caption: "Car 936 and its big yellow reel of cable, made by the A. C. Gilbert Co., New Haven." },
    { chapter: "The trains", file: "IMG_3066", caption: "The Gulf tank car, number 925, passing the red mushroom." },

    { chapter: "At the controls", file: "IMG_3058", caption: "The American Flyer transformer. The label says 30 minutes, maximum." },
    { chapter: "At the controls", file: "IMG_3054", caption: "A Lionel type 1031, 40 watts, and the button that unloads the log car." },
    { chapter: "At the controls", file: "IMG_3055", caption: "Two levers, two switches. Green for one way, red for the other." },
    { chapter: "At the controls", file: "IMG_3059", caption: "A switch up close: inside loop or outside loop?" },
    { chapter: "At the controls", file: "IMG_3053", caption: "The American Flyer billboard, beside the line." },

    { chapter: "Along the line", file: "IMG_3091", caption: "The Lionel station. Press the button to blow the whistle." },
    { chapter: "Along the line", file: "IMG_3074", caption: "The water tower, spout down, over an empty gondola." },
    { chapter: "Along the line", file: "IMG_3073", caption: "Standard Oil, with a hand-built catwalk between the tanks." },
    { chapter: "Along the line", file: "IMG_3070", caption: "The little station that is always under snow." },
    { chapter: "Along the line", file: "IMG_3089", caption: "The engineering marvel of the outside loop." },
    { chapter: "Along the line", file: "IMG_3072", caption: "A very large mushroom, with hearts." },

    { chapter: "Around town", file: "IMG_3060", caption: "The brick church, on the island inside the Lionel loop." },
    { chapter: "Around town", file: "IMG_3050", caption: "The same church from the bell tower side, with the passenger train going by." },
    { chapter: "Around town", file: "IMG_3079", caption: "St. Mary’s. It is always three o’clock." },
    { chapter: "Around town", file: "IMG_3052", caption: "The Toy Store, open for Christmas." },
    { chapter: "Around town", file: "IMG_3084", caption: "The competition across town." },
    { chapter: "Around town", file: "IMG_3090", caption: "And a third: the Cobblestone Toy Emporium. This is a good town for toys." },
    { chapter: "Around town", file: "IMG_3081", caption: "The blue house, a wreath in every upstairs window." },
    { chapter: "Around town", file: "IMG_3077", caption: "The white house, under the golden tree." },
    { chapter: "Around town", file: "IMG_3083", caption: "Red door, felt roof, flag out front." },
    { chapter: "Art’s invention", file: "IMG_3082", caption: "Art’s own under-appreciated invention: the log loader. Just keep winding the crank in one direction, and it unloads a log and drops it. Genius!" },
    { chapter: "Art’s invention", file: "IMG_3082-closeup", caption: "The log loader up close: one crank, one wooden shaft, two strings and a metal tray." },
    { chapter: "Around town", file: "IMG_3086", caption: "The Wool Shop." },
    { chapter: "Around town", file: "IMG_3051", caption: "The Victorian on the corner." },

    { chapter: "The locals", file: "IMG_3085", caption: "The carolers, in full voice." },
    { chapter: "The locals", file: "IMG_3088", caption: "Lunch is served: sandwiches and watermelon." },
    { chapter: "The locals", file: "IMG_3087", caption: "The farmer, on his way somewhere." },
    { chapter: "The locals", file: "IMG_3075", caption: "The dog has the best view of the trains." },
    { chapter: "The locals", file: "IMG_3078", caption: "The fairies’ corner, with balloons and a goldfish." },
    { chapter: "The locals", file: "IMG_3080", caption: "The rocking rooster, waiting for the next train." },
    { chapter: "The locals", file: "IMG_3076", caption: "A present by the tracks." },

    { chapter: "Lanterns", file: "IMG_3092", caption: "The red railroad lantern that hangs over it all." },
    { chapter: "Lanterns", file: "IMG_3093", caption: "Snow outside, trains inside. Thank you, Art." },
  ],
};
