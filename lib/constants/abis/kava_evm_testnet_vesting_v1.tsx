export default [
	{
		"inputs": [
			{
				"internalType": "address",
				"name": "_protocolManager",
				"type": "address"
			},
			{
				"internalType": "address",
				"name": "_rewardEscrow",
				"type": "address"
			}
		],
		"stateMutability": "nonpayable",
		"type": "constructor"
	},
	{
		"inputs": [],
		"name": "ACCOUNT_IS_ACTIVE_GOV",
		"type": "error"
	},
	{
		"inputs": [],
		"name": "ASSET_BLACKLISTED",
		"type": "error"
	},
	{
		"inputs": [],
		"name": "DEPOSITS_DEACTIVATED",
		"type": "error"
	},
	{
		"inputs": [],
		"name": "INVALID_START_TIME",
		"type": "error"
	},
	{
		"inputs": [],
		"name": "INVALID_VESTING_OWNER",
		"type": "error"
	},
	{
		"inputs": [],
		"name": "INVALID_VESTING_RECIPIENT",
		"type": "error"
	},
	{
		"inputs": [],
		"name": "INVALID_VEST_STEP_SETTINGS",
		"type": "error"
	},
	{
		"inputs": [],
		"name": "INVALID_ZERO_ADDRESS",
		"type": "error"
	},
	{
		"inputs": [],
		"name": "MAX_DEPOSIT_FEE_PERCENT_EXCEEDED",
		"type": "error"
	},
	{
		"inputs": [],
		"name": "UNAUTHORIZED_GOV",
		"type": "error"
	},
	{
		"inputs": [],
		"name": "UNAUTHORIZED_VESTING_RECIPIENT",
		"type": "error"
	},
	{
		"anonymous": false,
		"inputs": [
			{
				"indexed": true,
				"internalType": "address",
				"name": "caller",
				"type": "address"
			},
			{
				"indexed": true,
				"internalType": "uint256",
				"name": "timestamp",
				"type": "uint256"
			}
		],
		"name": "LogActivateProtocolFee",
		"type": "event"
	},
	{
		"anonymous": false,
		"inputs": [
			{
				"indexed": true,
				"internalType": "uint256",
				"name": "vestId",
				"type": "uint256"
			},
			{
				"indexed": true,
				"internalType": "uint256",
				"name": "ownerShares",
				"type": "uint256"
			},
			{
				"indexed": true,
				"internalType": "uint256",
				"name": "recipientShares",
				"type": "uint256"
			},
			{
				"indexed": false,
				"internalType": "contract IERC20",
				"name": "token",
				"type": "address"
			},
			{
				"indexed": false,
				"internalType": "uint256",
				"name": "timestamp",
				"type": "uint256"
			}
		],
		"name": "LogCancelVesting",
		"type": "event"
	},
	{
		"anonymous": false,
		"inputs": [
			{
				"indexed": true,
				"internalType": "uint256",
				"name": "vestId",
				"type": "uint256"
			},
			{
				"indexed": false,
				"internalType": "contract IERC20",
				"name": "token",
				"type": "address"
			},
			{
				"components": [
					{
						"internalType": "address",
						"name": "owner",
						"type": "address"
					},
					{
						"internalType": "address",
						"name": "recipient",
						"type": "address"
					}
				],
				"indexed": false,
				"internalType": "struct StreamManager.OwnerRecipientParams",
				"name": "ownerRecipientParams",
				"type": "tuple"
			},
			{
				"indexed": false,
				"internalType": "uint256",
				"name": "amount",
				"type": "uint256"
			},
			{
				"components": [
					{
						"internalType": "uint256",
						"name": "cliffDuration",
						"type": "uint256"
					},
					{
						"internalType": "uint256",
						"name": "stepDuration",
						"type": "uint256"
					},
					{
						"internalType": "uint256",
						"name": "steps",
						"type": "uint256"
					}
				],
				"indexed": false,
				"internalType": "struct StreamManager.VestCliffStepParams",
				"name": "vestCliffStepParams",
				"type": "tuple"
			},
			{
				"components": [
					{
						"internalType": "uint256",
						"name": "cliffShares",
						"type": "uint256"
					},
					{
						"internalType": "uint256",
						"name": "stepShares",
						"type": "uint256"
					}
				],
				"indexed": false,
				"internalType": "struct StreamManager.CliffStepShares",
				"name": "cliffSteShares",
				"type": "tuple"
			},
			{
				"components": [
					{
						"internalType": "uint256",
						"name": "createdAt",
						"type": "uint256"
					},
					{
						"internalType": "uint256",
						"name": "startTime",
						"type": "uint256"
					}
				],
				"indexed": false,
				"internalType": "struct StreamManager.VestDurationParams",
				"name": "durationParams",
				"type": "tuple"
			}
		],
		"name": "LogCreateVesting",
		"type": "event"
	},
	{
		"anonymous": false,
		"inputs": [
			{
				"indexed": true,
				"internalType": "address",
				"name": "caller",
				"type": "address"
			},
			{
				"indexed": true,
				"internalType": "uint256",
				"name": "timestamp",
				"type": "uint256"
			}
		],
		"name": "LogDeactivateProtocolFee",
		"type": "event"
	},
	{
		"anonymous": false,
		"inputs": [
			{
				"indexed": true,
				"internalType": "address",
				"name": "caller",
				"type": "address"
			},
			{
				"indexed": true,
				"internalType": "address",
				"name": "account",
				"type": "address"
			},
			{
				"indexed": true,
				"internalType": "uint256",
				"name": "timestamp",
				"type": "uint256"
			}
		],
		"name": "LogExcludeFromPrototocolFee",
		"type": "event"
	},
	{
		"anonymous": false,
		"inputs": [
			{
				"indexed": true,
				"internalType": "address",
				"name": "caller",
				"type": "address"
			},
			{
				"indexed": true,
				"internalType": "address",
				"name": "account",
				"type": "address"
			},
			{
				"indexed": true,
				"internalType": "uint256",
				"name": "timestamp",
				"type": "uint256"
			}
		],
		"name": "LogIncludeInProtocolFee",
		"type": "event"
	},
	{
		"anonymous": false,
		"inputs": [
			{
				"indexed": true,
				"internalType": "address",
				"name": "caller",
				"type": "address"
			},
			{
				"indexed": true,
				"internalType": "bool",
				"name": "isDepositDeactivated",
				"type": "bool"
			},
			{
				"indexed": true,
				"internalType": "uint256",
				"name": "timestamp",
				"type": "uint256"
			}
		],
		"name": "LogPauseDeposits",
		"type": "event"
	},
	{
		"anonymous": false,
		"inputs": [
			{
				"indexed": true,
				"internalType": "address",
				"name": "caller",
				"type": "address"
			},
			{
				"indexed": true,
				"internalType": "address",
				"name": "prevRewardEscrow",
				"type": "address"
			},
			{
				"indexed": true,
				"internalType": "address",
				"name": "newRewardEsvrow",
				"type": "address"
			},
			{
				"indexed": false,
				"internalType": "uint256",
				"name": "timestamp",
				"type": "uint256"
			}
		],
		"name": "LogSetRewardEscrow",
		"type": "event"
	},
	{
		"anonymous": false,
		"inputs": [
			{
				"indexed": true,
				"internalType": "address",
				"name": "caller",
				"type": "address"
			},
			{
				"indexed": true,
				"internalType": "bool",
				"name": "isDepositDeactivated",
				"type": "bool"
			},
			{
				"indexed": true,
				"internalType": "uint256",
				"name": "timestamp",
				"type": "uint256"
			}
		],
		"name": "LogUnPauseDeposits",
		"type": "event"
	},
	{
		"anonymous": false,
		"inputs": [
			{
				"indexed": true,
				"internalType": "uint256",
				"name": "vestId",
				"type": "uint256"
			},
			{
				"indexed": true,
				"internalType": "address",
				"name": "newOwner",
				"type": "address"
			}
		],
		"name": "LogUpdateOwner",
		"type": "event"
	},
	{
		"anonymous": false,
		"inputs": [
			{
				"indexed": true,
				"internalType": "address",
				"name": "caller",
				"type": "address"
			},
			{
				"indexed": true,
				"internalType": "uint256",
				"name": "prevProtocolFeePercent",
				"type": "uint256"
			},
			{
				"indexed": true,
				"internalType": "uint256",
				"name": "newProtocolFeePercent",
				"type": "uint256"
			},
			{
				"indexed": false,
				"internalType": "uint256",
				"name": "timestamp",
				"type": "uint256"
			}
		],
		"name": "LogUpdateProtocolFeePercent",
		"type": "event"
	},
	{
		"anonymous": false,
		"inputs": [
			{
				"indexed": true,
				"internalType": "address",
				"name": "caller",
				"type": "address"
			},
			{
				"indexed": true,
				"internalType": "address",
				"name": "prevProtocolGov",
				"type": "address"
			},
			{
				"indexed": true,
				"internalType": "address",
				"name": "newProtocolGov",
				"type": "address"
			},
			{
				"indexed": false,
				"internalType": "uint256",
				"name": "timestamp",
				"type": "uint256"
			}
		],
		"name": "LogUpdateProtocolGov",
		"type": "event"
	},
	{
		"anonymous": false,
		"inputs": [
			{
				"indexed": true,
				"internalType": "address",
				"name": "caller",
				"type": "address"
			},
			{
				"indexed": true,
				"internalType": "address",
				"name": "prevRecipient",
				"type": "address"
			},
			{
				"indexed": true,
				"internalType": "address",
				"name": "newRecipient",
				"type": "address"
			},
			{
				"indexed": false,
				"internalType": "uint256",
				"name": "timestamp",
				"type": "uint256"
			}
		],
		"name": "LogUpdateRecipient",
		"type": "event"
	},
	{
		"anonymous": false,
		"inputs": [
			{
				"indexed": false,
				"internalType": "uint256",
				"name": "vestId",
				"type": "uint256"
			},
			{
				"indexed": false,
				"internalType": "contract IERC20",
				"name": "token",
				"type": "address"
			},
			{
				"indexed": true,
				"internalType": "address",
				"name": "caller",
				"type": "address"
			},
			{
				"indexed": true,
				"internalType": "address",
				"name": "recipient",
				"type": "address"
			},
			{
				"indexed": true,
				"internalType": "uint256",
				"name": "amount",
				"type": "uint256"
			},
			{
				"indexed": false,
				"internalType": "uint256",
				"name": "timestamp",
				"type": "uint256"
			}
		],
		"name": "LogWithdrawFromVesting",
		"type": "event"
	},
	{
		"inputs": [],
		"name": "FEE_PRECISION",
		"outputs": [
			{
				"internalType": "uint256",
				"name": "",
				"type": "uint256"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "PERCENTAGE_PRECISION",
		"outputs": [
			{
				"internalType": "uint256",
				"name": "",
				"type": "uint256"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "_vestId",
				"type": "uint256"
			}
		],
		"name": "cancelVesting",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [
			{
				"components": [
					{
						"internalType": "contract IERC20",
						"name": "token",
						"type": "address"
					},
					{
						"internalType": "address",
						"name": "recipient",
						"type": "address"
					},
					{
						"internalType": "uint256",
						"name": "amount",
						"type": "uint256"
					},
					{
						"internalType": "uint256",
						"name": "start",
						"type": "uint256"
					},
					{
						"internalType": "uint256",
						"name": "cliffDuration",
						"type": "uint256"
					},
					{
						"internalType": "uint256",
						"name": "stepDuration",
						"type": "uint256"
					},
					{
						"internalType": "uint256",
						"name": "steps",
						"type": "uint256"
					},
					{
						"internalType": "uint256",
						"name": "stepPercentage",
						"type": "uint256"
					}
				],
				"internalType": "struct StreamManager.VestParams[]",
				"name": "_vestParams",
				"type": "tuple[]"
			}
		],
		"name": "createMultipleVesting",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [
			{
				"components": [
					{
						"internalType": "contract IERC20",
						"name": "token",
						"type": "address"
					},
					{
						"internalType": "address",
						"name": "recipient",
						"type": "address"
					},
					{
						"internalType": "uint256",
						"name": "amount",
						"type": "uint256"
					},
					{
						"internalType": "uint256",
						"name": "start",
						"type": "uint256"
					},
					{
						"internalType": "uint256",
						"name": "cliffDuration",
						"type": "uint256"
					},
					{
						"internalType": "uint256",
						"name": "stepDuration",
						"type": "uint256"
					},
					{
						"internalType": "uint256",
						"name": "steps",
						"type": "uint256"
					},
					{
						"internalType": "uint256",
						"name": "stepPercentage",
						"type": "uint256"
					}
				],
				"internalType": "struct StreamManager.VestParams",
				"name": "_vestParams",
				"type": "tuple"
			}
		],
		"name": "createVesting",
		"outputs": [
			{
				"internalType": "uint256",
				"name": "amount",
				"type": "uint256"
			},
			{
				"internalType": "uint256",
				"name": "vestId",
				"type": "uint256"
			},
			{
				"internalType": "uint256",
				"name": "stepShares",
				"type": "uint256"
			},
			{
				"internalType": "uint256",
				"name": "cliffShares",
				"type": "uint256"
			}
		],
		"stateMutability": "payable",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "_vestId",
				"type": "uint256"
			}
		],
		"name": "getAsset",
		"outputs": [
			{
				"internalType": "contract IERC20",
				"name": "asset",
				"type": "address"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "_vestId",
				"type": "uint256"
			}
		],
		"name": "getCliffDuration",
		"outputs": [
			{
				"internalType": "uint256",
				"name": "cliffDuration",
				"type": "uint256"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "_vestId",
				"type": "uint256"
			}
		],
		"name": "getCliffShares",
		"outputs": [
			{
				"internalType": "uint256",
				"name": "cliffShares",
				"type": "uint256"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "_vestId",
				"type": "uint256"
			}
		],
		"name": "getCreationTime",
		"outputs": [
			{
				"internalType": "uint256",
				"name": "createdAt",
				"type": "uint256"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "_vestId",
				"type": "uint256"
			}
		],
		"name": "getDepositedAmount",
		"outputs": [
			{
				"internalType": "uint256",
				"name": "depositedAmount",
				"type": "uint256"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "_vestId",
				"type": "uint256"
			}
		],
		"name": "getOwner",
		"outputs": [
			{
				"internalType": "address",
				"name": "owner",
				"type": "address"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "_vestId",
				"type": "uint256"
			}
		],
		"name": "getOwnerShares",
		"outputs": [
			{
				"internalType": "uint256",
				"name": "ownerShares",
				"type": "uint256"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "_vestId",
				"type": "uint256"
			}
		],
		"name": "getRecipient",
		"outputs": [
			{
				"internalType": "address",
				"name": "recipient",
				"type": "address"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "_vestId",
				"type": "uint256"
			}
		],
		"name": "getRecipientShares",
		"outputs": [
			{
				"internalType": "uint256",
				"name": "recipientShares",
				"type": "uint256"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "_vestId",
				"type": "uint256"
			}
		],
		"name": "getStartTime",
		"outputs": [
			{
				"internalType": "uint256",
				"name": "startTime",
				"type": "uint256"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "_vestId",
				"type": "uint256"
			}
		],
		"name": "getStepShares",
		"outputs": [
			{
				"internalType": "uint256",
				"name": "stepShares",
				"type": "uint256"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "_vestId",
				"type": "uint256"
			}
		],
		"name": "getSteps",
		"outputs": [
			{
				"internalType": "uint256",
				"name": "vestingSteps",
				"type": "uint256"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "_vestId",
				"type": "uint256"
			}
		],
		"name": "getTotalClaimed",
		"outputs": [
			{
				"internalType": "uint256",
				"name": "claimed",
				"type": "uint256"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "_vestId",
				"type": "uint256"
			}
		],
		"name": "getVesting",
		"outputs": [
			{
				"internalType": "address",
				"name": "owner",
				"type": "address"
			},
			{
				"internalType": "address",
				"name": "recipient",
				"type": "address"
			},
			{
				"internalType": "contract IERC20",
				"name": "token",
				"type": "address"
			},
			{
				"internalType": "uint256",
				"name": "amount",
				"type": "uint256"
			},
			{
				"components": [
					{
						"internalType": "uint256",
						"name": "cliffDuration",
						"type": "uint256"
					},
					{
						"internalType": "uint256",
						"name": "stepDuration",
						"type": "uint256"
					},
					{
						"internalType": "uint256",
						"name": "steps",
						"type": "uint256"
					}
				],
				"internalType": "struct StreamManager.VestCliffStepParams",
				"name": "vestCliffStepParams",
				"type": "tuple"
			},
			{
				"internalType": "uint256",
				"name": "cliffShares",
				"type": "uint256"
			},
			{
				"internalType": "uint256",
				"name": "stepShares",
				"type": "uint256"
			},
			{
				"internalType": "uint256",
				"name": "claimed",
				"type": "uint256"
			},
			{
				"internalType": "uint256",
				"name": "vestId",
				"type": "uint256"
			},
			{
				"components": [
					{
						"internalType": "uint256",
						"name": "createdAt",
						"type": "uint256"
					},
					{
						"internalType": "uint256",
						"name": "startTime",
						"type": "uint256"
					}
				],
				"internalType": "struct StreamManager.VestDurationParams",
				"name": "durationParams",
				"type": "tuple"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "protocolManager",
		"outputs": [
			{
				"internalType": "contract IProtocolManager",
				"name": "",
				"type": "address"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "rewardEscrow",
		"outputs": [
			{
				"internalType": "contract IRewardEscrow",
				"name": "",
				"type": "address"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "address",
				"name": "_rewardEscrow",
				"type": "address"
			}
		],
		"name": "setRewardEscrow",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "address",
				"name": "",
				"type": "address"
			}
		],
		"name": "totalUserVestings",
		"outputs": [
			{
				"internalType": "uint256",
				"name": "",
				"type": "uint256"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "_vestId",
				"type": "uint256"
			},
			{
				"internalType": "address",
				"name": "_newOwner",
				"type": "address"
			}
		],
		"name": "updateOwner",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "_vestId",
				"type": "uint256"
			},
			{
				"internalType": "address",
				"name": "_newRecipient",
				"type": "address"
			}
		],
		"name": "updateRecipient",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "_vestId",
				"type": "uint256"
			}
		],
		"name": "vestBalance",
		"outputs": [
			{
				"internalType": "uint256",
				"name": "",
				"type": "uint256"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "address",
				"name": "",
				"type": "address"
			},
			{
				"internalType": "uint256",
				"name": "",
				"type": "uint256"
			}
		],
		"name": "vestingSchedulesByUser",
		"outputs": [
			{
				"components": [
					{
						"internalType": "address",
						"name": "owner",
						"type": "address"
					},
					{
						"internalType": "address",
						"name": "recipient",
						"type": "address"
					}
				],
				"internalType": "struct StreamManager.OwnerRecipientParams",
				"name": "ownerRecipientParams",
				"type": "tuple"
			},
			{
				"internalType": "contract IERC20",
				"name": "token",
				"type": "address"
			},
			{
				"internalType": "uint256",
				"name": "amount",
				"type": "uint256"
			},
			{
				"components": [
					{
						"internalType": "uint256",
						"name": "cliffDuration",
						"type": "uint256"
					},
					{
						"internalType": "uint256",
						"name": "stepDuration",
						"type": "uint256"
					},
					{
						"internalType": "uint256",
						"name": "steps",
						"type": "uint256"
					}
				],
				"internalType": "struct StreamManager.VestCliffStepParams",
				"name": "vestCliffStepParams",
				"type": "tuple"
			},
			{
				"components": [
					{
						"internalType": "uint256",
						"name": "cliffShares",
						"type": "uint256"
					},
					{
						"internalType": "uint256",
						"name": "stepShares",
						"type": "uint256"
					}
				],
				"internalType": "struct StreamManager.CliffStepShares",
				"name": "cliffStepShares",
				"type": "tuple"
			},
			{
				"internalType": "uint256",
				"name": "claimed",
				"type": "uint256"
			},
			{
				"internalType": "uint256",
				"name": "vestId",
				"type": "uint256"
			},
			{
				"components": [
					{
						"internalType": "uint256",
						"name": "createdAt",
						"type": "uint256"
					},
					{
						"internalType": "uint256",
						"name": "startTime",
						"type": "uint256"
					}
				],
				"internalType": "struct StreamManager.VestDurationParams",
				"name": "durationParams",
				"type": "tuple"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "_vestId",
				"type": "uint256"
			}
		],
		"name": "withdrawFromVesting",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	}
]