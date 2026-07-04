//Listagem da home

import { gql } from '@apollo/client';

export const GET_EPISODES = gql`
  query GetEpisodes($name: String) {
    episodes(filter: { name: $name }) {
      results {
        id
        name
        air_date
        episode
        characters {
          id
        }
      }
    }
  }
`;

export const GET_EPISODES_DETAILS = gql`
  query GetEpisodeDetails($id: ID!) {
    episode(id: $id) {
      id
      name
      air_date
      episode
      characters {
        id
        name
        status
        species
        image
      }
    }
  }
`;