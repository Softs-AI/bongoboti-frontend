declare module "react-star-ratings" {
  import React from "react";

  export interface StarRatingProps {
    rating: number;
    starRatedColor?: string;
    starEmptyColor?: string;
    starHoverColor?: string;
    numberOfStars?: number;
    name?: string;
    starDimension?: string;
    starSpacing?: string;
    changeRating?: (newRating: number, name: string) => void;
  }

  // Declare the class component explicitly
  export default class StarRatings extends React.Component<StarRatingProps> {
    refs: {
      [key: string]: React.ReactInstance;
    };
  }
}
