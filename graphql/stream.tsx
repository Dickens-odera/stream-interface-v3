import { ApolloClient, InMemoryCache, gql } from "@apollo/client";
import type { DocumentNode } from "@apollo/client";
import { BigNumber } from "@ethersproject/bignumber";

import {
  ARBITRUM_MAINNET_ID,
  AVALANCHE_MAINNET_ID,
  BSC_MAINNET_ID,
  ETHEREUM_MAINNET_ID,
  GOERLI_ID,
  OPTIMISM_MAINNET_ID,
  POLYGON_MAINNET_ID,
  LINEA_MAINNET_ID,
  LINEA_TESTNET_ID,
  CELO_MAINNET_ID,
  BASE_MAINNET_CHAIN_ID
} from "../helpers/tokens";
import type { AjiraPayChainId  } from "../helpers/tokens";
import { Stream } from '../helpers/stream'

type Response = {
  data: { streams: IncomingStreamData[] }; 
};

type StreamDataResponse = {
  data: { stream: Stream};
}

export type TokenInfoData = {
  id: string;
  decimals: number;
  symbol: string;
  name: string;
}

export type IncomingStreamData = {
  id: BigNumber;
  deposit: BigNumber;
  startTime: BigNumber;
  stopTime: BigNumber;
  recipient: string;
  sender: string;
  timestamp: BigNumber;
  token: TokenInfoData
}

const subgraphUri: { [key in AjiraPayChainId]: string } = {
  [ARBITRUM_MAINNET_ID]: "https://api.studio.thegraph.com/query/70054/ajirapay-arbitrum/v0.0.1",//"https://api.thegraph.com/subgraphs/name/tujiajiri-africa/ajirapay-arbitrum",
  [AVALANCHE_MAINNET_ID]: "",
  [BSC_MAINNET_ID]: "https://api.studio.thegraph.com/query/70054/ajirapay-bsc/v0.0.1",
  [GOERLI_ID]: "",
  [ETHEREUM_MAINNET_ID]: "",
  [OPTIMISM_MAINNET_ID]: "",
  [POLYGON_MAINNET_ID]: "https://api.studio.thegraph.com/query/70054/ajirapay-polygon/v0.0.1",//"https://api.thegraph.com/subgraphs/name/tujiajiri-africa/ajirapay-polygon",
  [LINEA_TESTNET_ID]: "https://graph-query.goerli.linea.build/subgraphs/name/tujiajiri-africa/ajirapay-linea-goerli",
  [LINEA_MAINNET_ID]: "https://api.studio.thegraph.com/query/70054/ajirapay-linea/v0.0.1",//"https://api.studio.thegraph.com/query/70054/ajirapay-linea/latest", //"https://graph-query.linea.build/subgraphs/name/ajirapay-finance/ajirapay-linea-mainnet"
  [CELO_MAINNET_ID] : "https://api.studio.thegraph.com/query/70054/ajirapay-celo/v0.0.1",
  [BASE_MAINNET_CHAIN_ID]: "https://api.studio.thegraph.com/query/70054/ajirapay-base/version/latest"
};

const STREAM_QUERY: string = `
  id
  deposit
  startTime
  stopTime
  recipient
  sender
  timestamp
  token {
    id
    decimals
    symbol
    name
  }
`;

const SINGLE_STREAM_QUERY: string = `
  deposit
  id
  sender
  recipient
  ratePerSecond
  timestamp
  startTime
  stopTime
  txs {
    id
    txhash
    block
    event
    timestamp
  }
  token{
    id
    decimals
    name
    symbol
  }
  cancellation{
    id
    recipientBalance
    senderBalance
    timestamp
    txhash
  }
`

const STREAM_WITHDRAWALS_QUERY: string = `
  id
  amount
  timestamp
  txhash
  token{
    id
    decimals
    name
    symbol
  }
`

const GET_PAGINATED_INCOMING_STREAMS: DocumentNode = gql`
  query streams($first: Int!, $skip: Int!, $recipient: String!) {
    streams(first: $first, orderBy: timestamp, orderDirection: desc, skip: $skip, where: { recipient: $recipient }) {
      ${STREAM_QUERY}
    }
  }
`;

const GET_PAGINATED_OUTGOING_STREAMS: DocumentNode = gql`
  query streams($first: Int!, $skip: Int!, $sender: String!) {
    streams(first: $first, orderBy: timestamp, orderDirection: desc, skip: $skip, where: { sender: $sender }) {
      ${STREAM_QUERY}
    }
  }
`;

const GET_SINGLE_STREAM_INFO: DocumentNode = gql`
  query stream($id: Int!){
    stream(id: $id){
      ${SINGLE_STREAM_QUERY}
    }
  }
`

async function getPaginatedIncomingStreams(
 
  client: ApolloClient<any>,
  first: number,
  userAddress: string,
  skip: number,
): Promise<Response> {
  return client.query({
    query: GET_PAGINATED_INCOMING_STREAMS,
    variables: {
      first,
      skip,
      recipient: userAddress,
    },
  });
}

async function getPaginatedOutgoingStreams(
  
  client: ApolloClient<any>,
  first: number,
  userAddress: string,
  skip: number,
): Promise<Response> {
  return client.query({
    query: GET_PAGINATED_OUTGOING_STREAMS,
    variables: {
      first,
      skip,
      sender: userAddress,
    },
  });
}

async function getSingleStreamData(

  client: ApolloClient<any>,
  id: number,
): Promise<StreamDataResponse>{
  return client.query({
    query: GET_SINGLE_STREAM_INFO,
    variables: {
      id: id
    },
  })
};

async function getStream(
  
  query: (client: ApolloClient<any>, id: number) => Promise<StreamDataResponse>,
  chainId: AjiraPayChainId,
  id: number
): Promise<Stream> {
  const client = new ApolloClient({
    cache: new InMemoryCache(),
    uri: subgraphUri[chainId],
  });

  let stream: Stream;

  try {
    const res: StreamDataResponse = await query(client, id);
    stream = res.data.stream;
  } catch (error) {
    throw error;
  }
  return stream;
}

async function getStreams(
  
  query: (client: ApolloClient<any>, first: number, userAddress: string, skip: number) => Promise<Response>,
  chainId: AjiraPayChainId,
  userAddress: string,
): Promise<IncomingStreamData[]> {
  const client = new ApolloClient({
    cache: new InMemoryCache(),
    uri: subgraphUri[chainId],
  });

  let ended: boolean = false;
  const first: number = 1000;
  let skip: number = 0;
  let streams: IncomingStreamData[] = [];

  while (!ended) {
    try {
      
      const res: Response = await query(client, first, userAddress, skip);
      skip += first;

      streams = [...streams, ...res.data.streams];
      if (res.data.streams.length < first) {
        ended = true;
      }
    } catch (error) {
      ended = true;
      throw error;
    }
  }

  return streams;
}
//stream data
export async function getIncomingStreams(chainId: AjiraPayChainId, userAddress: string): Promise<IncomingStreamData[]> {
  return getStreams(getPaginatedIncomingStreams, chainId, userAddress);
}

export async function getOutgoingStreams(chainId: AjiraPayChainId, userAddress: string): Promise<IncomingStreamData[]> {
  return getStreams(getPaginatedOutgoingStreams, chainId, userAddress);
}

export async function getStreamInfo(chainId: AjiraPayChainId, streamId: number): Promise<Stream>{
  return getStream(getSingleStreamData, chainId, streamId)
}
