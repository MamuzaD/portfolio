import aragornUrl from "@/assets/media/aragorn.gif?url"
import arrivalUrl from "@/assets/media/arrival.jpg?url"
import bilboUrl from "@/assets/media/bilbo.jpg?url"
import gandalf1Url from "@/assets/media/gandalf1.jpg?url"
import gandalf2Url from "@/assets/media/gandalf2.jpg?url"
import geraltUrl from "@/assets/media/geralt.jpg?url"
import gladiatorUrl from "@/assets/media/gladiator.jpg?url"
import gowUrl from "@/assets/media/gow.webp?url"
import minecraft1Url from "@/assets/media/minecraft1.jpg?url"
import minecraft2Url from "@/assets/media/minecraft2.jpg?url"
import remyUrl from "@/assets/media/remy.jpg?url"
import seanUrl from "@/assets/media/sean.jpg?url"

type quote = {
  quote: string
  author: string
  media: string
  src: string
}

export const quotes: quote[] = [
  {
    quote: "Wind's howling",
    author: "Geralt",
    media: "Witcher 3: Wild Hunt",
    src: geraltUrl,
  },
  {
    quote: "I knew a man once who said, 'Death smiles at us all. All a man can do is smile back.'",
    author: "Maximus",
    media: "Gladiator",
    src: gladiatorUrl,
  },
  {
    quote: "This player dreamed of sunlight and trees. Of fire and water. It dreamed it created.",
    author: "Julian Gough",
    media: "Minecraft",
    src: minecraft1Url,
  },

  {
    quote: "I would have gone with you to end, to the very fires of Mordor.",
    author: "Aragorn",
    media: "The Lord of the Rings",
    src: aragornUrl,
  },
  {
    quote: "Open your heart.",
    author: "Kratos",
    media: "God of War: Ragnarok",
    src: gowUrl,
  },
  {
    quote: "And the player was the universe. And the player was love.",
    author: "Julian Gough",
    media: "Minecraft",
    src: minecraft2Url,
  },
  {
    quote: "All we have to decide is what to do with the time that is given to us.",
    author: "Gandalf",
    media: "The Lord of the Rings",
    src: gandalf1Url,
  },
  {
    quote: "Not all those who wander are lost.",
    author: "Bilbo Baggins",
    media: "The Lord of the Rings",
    src: bilboUrl,
  },
  {
    quote: "The world is not in your books and maps. It's out there.",
    author: "Gandalf",
    media: "The Hobbit",
    src: gandalf2Url,
  },
  {
    quote: "People call those imperfections, but no, that’s the good stuff.",
    author: "Sean",
    media: "Good Will Hunting",
    src: seanUrl,
  },
  {
    quote:
      "But now I'm not so sure I believe in beginnings and endings. There are days that define your story beyond your life.",
    author: "Louise",
    media: "The Arrival",
    src: arrivalUrl,
  },
  {
    quote: "The only thing predictable about life is its unpredictability.",
    author: "Remy",
    media: "Ratatouille",
    src: remyUrl,
  },
]
