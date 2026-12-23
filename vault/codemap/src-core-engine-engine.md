---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/engine.ts（9641行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲームエンジン本体。applyAction(state, action) で新しい状態を返す純粋な入口を持ち、

## トップレベル

- L118 **export** interface `ApplyResult`
- L123 **export** fn `applyAction`
- L127 fn `applyOne`
- L142 **export** class `IllegalAction`
- L144 interface `Response`
- L212 **export** fn `describeTrigger`
- L222 **export** interface `PendingEffectItem`
- L234 **export** fn `pendingEffectList`
- L260 fn `civAssignable`
- L277 fn `bindSubjectFilters`
- L309 fn `bindCondition`
- L316 fn `bindEvent`
- L347 **export** class `Ctx`
- L9636 **export** fn `cancelableSource`

## メソッド

- L360 `handle`
- L475 `manualMoveByRule`
- L515 `manual`
- L523 `nextPhase`
- L530 `enterPhase`
- L536 `runPhase`
- L682 `turnSwitch`
- L739 `chargeMana`
- L752 `auraAttached`
- L762 `playCard`
- L875 `picksOwnShields`
- L881 `playAlt`
- L901 `payAlt`
- L990 `battleBonus`
- L1007 `attack`
- L1041 `respond`
- L1064 `run`
- L1100 `insertFront`
- L1104 `flushTriggers`
- L1125 `faceDownUntapped`
- L1129 `offerHandTriggers`
- L1180 `pickManaToUntap`
- L1196 `gateCandidates`
- L1203 `gateReady`
- L1213 `fireZoneGates`
- L1229 `execZoneGate`
- L1272 `addTrigger`
- L1277 `execPickTrigger`
- L1303 `takeResponse`
- L1310 `holdDiscard`
- L1323 `noteUse`
- L1328 `effectTasks`
- L1333 `exec`
- L2751 `hasShieldTrigger`
- L2757 `execShieldTrigger`
- L2815 `spellTriggerGranted`
- L2822 `chosenCount`
- L2829 `conditionalTrigger`
- L2838 `execAttackSwap`
- L2922 `carryAttackCount`
- L2931 `stackFromBattle`
- L2962 `execCommandUnseal`
- L3019 `finalField`
- L3025 `sealsLocked`
- L3033 `sealCard`
- L3052 `afterSealRemoved`
- L3080 `crossGear`
- L3087 `godLinkHeads`
- L3104 `linkGod`
- L3115 `checkForcedAttack`
- L3121 `gearFromUnder`
- L3138 `godHead`
- L3142 `execLeave`
- L3610 `payCandidates`
- L3665 `execEffect`
- L7509 `useFree`
- L7556 `playFree`
- L7593 `execMove`
- L7732 `popTop`
- L7755 `faceUpShields`
- L7761 `removeFromShield`
- L7779 `placeOnShield`
- L7802 `putUnder`
- L7828 `deckLookReplaced`
- L7835 `underPlaced`
- L7841 `fireHyperspatialTriggers`
- L7856 `setTapped`
- L7865 `moveTo`
- L7875 `putEvolutionFree`
- L7922 `evolveTask`
- L7926 `putIntoBattle`
- L7948 `lookAtTop`
- L8104 `awakenLink`
- L8139 `equipEvolveLink`
- L8174 `unlink`
- L8196 `removeOwnSeals`
- L8231 `soulRaid`
- L8264 `withTargets`
- L8438 `abilityTasks`
- L8454 `fireElementEntered`
- L8464 `doublesLeave`
- L8471 `turnTriggers`
- L8480 `triggerFrom`
- L8549 `addSimultaneousSubject`
- L8561 `untapCreature`
- L8577 `graveWatchers`
- L8581 `awake`
- L8586 `triggerOthers`
- L8594 `whoMatches`
- L8599 `emit`
- L8972 `random`
- L8978 `shuffle`
- L8993 `topOfDeck`
- L8998 `draw`
- L9060 `deckToGrave`
- L9070 `shieldStays`
- L9074 `moveCard`
- L9360 `deckLockedBy`
- L9365 `checkStateBased`
- L9421 `gameOver`
- L9447 `sendUnderToDeckBottom`
- L9462 `avertLossFromHand`
- L9479 `avertLossDestroySelf`
- L9516 `avertLossDestroyOwn`
- L9562 `avertLossUnder`
- L9578 `avertLoss`
- L9622 `name`
- L9630 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:364 · CROSS:366 · HYPERIZE:379 · CANCEL_EFFECT:388 · CONCEDE:398 · MANUAL_MOVE:401 · MANUAL_TAP:412 · MANUAL_DRAW:417 · MANUAL_SHUFFLE:422 · MANUAL_POWER:427 · MANUAL_LOG:432 · NEXT_PHASE:442 · END_TURN:445 · CHARGE_MANA:448 · PLAY_CARD:450 · ATTACK:453 · TAP_ABILITY:455

### runPhase
start:543 · draw:627 · end:637

### exec
phase:1336 · elseMana:1340 · costPick:1350 · turnSwitch:1372 · effect:1376 · denyTriggers:1405 · confirmOptional:1425 · castSpell:1445 · spellToGrave:1546 · enterBattle:1724 · leave:2079 · commandUnseal:2082 · attackSwap:2085 · attackSwapOrder:2088 · pickTrigger:2101 · stepTrigger:2104 · abilityEnd:2129 · kirifudash:2132 · attackEnd:2148 · linkRelease:2191 · hyperize:2209 · blockStep:2230 · attackResolve:2259 · battle:2286 · battleWon:2436 · beforeBreak:2440 · breakShields:2448 · shieldTrigger:2728 · orderShieldTriggers:2731

### execLeave
stay:3285 · flipSource:3287 · foeBreaksShield:3293 · releaseCellToHyper:3297 · tapSource:3310 · tapSelf:3313 · millCheck:3316 · shedUnder:3328 · underToDeckBottom:3343 · gearBack:3353 · awakenSelf:3363 · unflip:3366 · shedTop:3380 · seal:3394 · escape:3403 · selfToMana:3413 · destroySelf:3416 · shieldToGrave:3419 · forbiddenCores:3434 · detachGear:3444 · faceUpShieldDown:3449 · faceUpShieldToGrave:3460 · avertCost:3478 · payCards:3511 · destroyOther:3548

### execEffect
draw:3672 · addManaFromDeck:3705 · addShieldFromDeck:3707 · choose:3715 · nextSummonDiscount:3720 · sealSelf:3724 · drawPerManaCivThenBottom:3727 · drawExtra:3735 · peekTopPlay:3738 · manaThenReveal:3750 · gStrikeUsed:3767 · kingCombine:3770 · gachinkoPlay:3782 · twinSpellsThenEnter:3803 · swapElementMana:3825 · markUsed:3852 · deckTopTo:3857 · revealUntilSameCost:3916 · discardRandom:3938 · discardSwap:3977 · faceDownShieldCards:4003 · topTwoAsShield:4013 · fightEach:4028 · payTopCard:4039 · paidSummon:4070 · searchEvolveOntoSource:4094 · revealTopMulticolor:4114 · kingSpellDone:4121 · destroyDuplicates:4125 · seal:4143 · repeatSummonTriggers:4147 · parityLock:4154 · stackTwo:4164 · linkGods:4186 · lockSpellCost:4210 · gachinkoRepeat:4220 · revealDistinctTypes:4247 · markUsed:4268 · lockSpellCiv:4271 · graveAuraByDestroyedCost:4288 · grTopToBottom:4305 · untapFormerUnder:4317 · underRandomToGrave:4321 · discardUnder:4335 · optional:4396 · opponentMay:4406 · sBack:4410 · ifChosen:4421 · repeat:4426 · chooseDest:4455 · revealTopAll:4475 · revealUntil:4502 · revealPairByDiscard:4553 · returnThisSpell:4563 · soulRelease:4566 · winIfLastUnder:4584 · extraTurnPerTop:4592 · moveUnderMany:4599 · revealTopLure:4635 · markCreature:4663 · swapShieldDeckTop:4667 · splitPiles:4694 · raceTopThree:4718 · tuckUnder:4748 · flipAll:4765 · flipChosenPsychic:4775 · lockCostOfChosen:4790 · hyperPerChosenCost:4801 · equipChosenWeapon:4806 · attachGear:4831 · buzzRenda:4861 · upToTimes:4901 · magibomber:4911 · attachSelfToAttacker:4945 · lookAttachAura:4950 · grPerOtherAura:4986 · moveAura:4995 · grPerExcess:5001 · recastSelf:5006 · kirikoSpells:5019 · jojoMax:5059 · magiFight:5067 · auraFromGrave:5073 · blockedFoeDown:5079 · revealUntilDestroySmaller:5084 · tapManaQuake:5095 · revealFoePickBury:5119 · budgetPutFromManaGrave:5134 · revealAllRacePutOne:5158 · holdInHyperspatial:5183 · returnHeld:5188 · equipFromHyper:5196 · chooseRace:5222 · revealSpellsUnderSelf:5240 · castSpellUnderSelf:5252 · sabakiZ:5270 · tamaseedsBecomeCreatures:5276 · zeronLink:5279 · zeronBirth:5288 · zeroFoePower:5302 · civBury:5305 · buryOrdered:5330 · voidChoice:5345 · voidPut:5381 · crossSelf:5394 · mustAttackDestroy:5396 · underShield:5403 · crossToEvent:5421 · recross:5425 · yobinionFor:5440 · evolveOntoSelf:5451 · launcherE:5478 · lockAllBut:5503 · manual:5521 · extraTurn:5533 · skipRestOfTurn:5538 · ownerTopOrBottom:5547 · chooseName:5560 · useOnce:5580 · zoneGate:5585 · dSwitchFlip:5587 · winGame:5593 · breakShields:5597 · selfAction:5600 · turnStatic:5657 · playFree:5685 · cancelAttack:5702 · flipSelf:5709 · destroyTopCard:5732 · splitFate:5747 · castSelfTwin:5778 · castOwnTwin:5783 · atNextTurnStart:5802 · atTurnEnd:5803 · useAbilityOf:5816 · godLink:5861 · godUnlink:5876 · swapGraveMana:5894 · shieldForce:5903 · dynamo:5919 · shieldPlus:5930 · handPlay:5972 · revealTopUse:6008 · ninjaChange:6098 · payMana:6118 · nextUseDiscount:6129 · reorderGr:6132 · peekTopVivid:6145 · auraFromMana:6163 · gatherAuras:6177 · moveAuraToOtherGr:6178 · destroyHostAfterBlock:6198 · revealDistinctRaces:6207 · chooseUntap:6227 · countOlUse:6240 · grSummon:6248 · afterAttack:6259 · unlockHyper:6267 · drawWhenDestroyed:6272 · protectBelowChosen:6276 · ownerChoose:6283 · deckSpellDuel:6295 · stealSpells:6324 · noUntapWhileSource:6346 · pickEachCivFromGrave:6351 · revealMatching:6371 · doubleNextEnterTrigger:6394 · borrowAbilities:6397 · bottomThenEvolveSelf:6405 · skipNextUntap:6415 · shuffleElement:6418 · chooseNumber:6431 · lookAtHand:6441 · tapOrUntap:6446 · millFoeUntilCreature:6464 · civPick:6486 · echoFoeHand:6521 · popcorn:6551 · duelistLink:6576 · foeManaZero:6604 · breakAllButChosen:6607 · markLeaveIfAttacked:6613 · bottomAndRevive:6616 · revealPerHit:6633 · holdTappedBySource:6640 · unblockedDynamoBreak:6643 · revealSpellToCast:6647 · foePicksMyHand:6664 · deckSameNameForChosen:6676 · colorlessExtraBreak:6681 · revealPick:6688 · handUnderCreature:6717 · formerAurasToHand:6731 · grPickSummon:6734 · formerUnderToHand:6753 · foeBuryFaceUp:6756 · loseGame:6775 · putSelfFromHand:6778 · fight:6781 · fightPair:6790 · gachinko:6827 · flipShieldFace:6853 · forceBlock:6859 · conditional:6863 · chooseOne:6868 · lookAtTop:6902 · pickAttackTarget:6905 · redirectAttack:6921 · putSelfOnto:6936 · becomeChosen:6949 · lockAttackUpToChosenCost:6958 · enterFromGrave:6965 · castManaTwins:6968 · mekuraidDone:7004 · powerMod:7010 · grantKeyword:7032 · move:7055 · ownerSacrifice:7057 · bounce:7062 · toHand:7063 · shieldToHand:7064 · graveyardToHand:7065 · toMana:7066 · toGraveyard:7067 · toShield:7068 · toDeckBottom:7069 · toDeckTop:7070 · putIntoBattle:7071 · destroy:7073 · ignoreStayThisTurn:7081 · tap:7084 · untap:7090 · turnFaceDown:7097 · putSelfIntoBattle:7102 · warpSummon:7109 · shuffleDeck:7121 · graveToDeckBottom:7128 · keepOneEachToDeck:7151 · graveyardToDeck:7202 · refreshHandShields:7232 · selfUnder:7263 · underOrShieldPile:7276 · revealTopUseOr:7324 · peekTopUse:7341 · revealTopCard:7376 · playRevealed:7433 · soulRaid:7456 · removeOwnSeals:7458 · equipEvolveLink:7460 · awakenLink:7463 · shieldGamble:7466 · playFromHandFree:7486

### execMove
abyss:7638 · battle:7647 · under:7667 · deckTop:7670 · deckBottom:7682 · shieldTop:7684

### emit
CARD_DRAWN:8605 · CREATURE_SUMMONED:8611 · CREATURE_DESTROYED:8704 · CARD_MOVED:8753 · CREATURE_LEFT:8792 · ATTACK_DECLARED:8804 · CREATURE_TAPPED:8829 · SHIELD_LEFT:8843 · UNDER_LEFT:8858 · CARD_TARGETED:8865 · BLOCKED:8872 · BATTLE_WON:8885 · TURN_STARTED:8901 · TURN_ENDED:8904 · BROKE_SHIELDS:8907 · SHIELD_BROKEN:8914 · SHIELD_ADDED:8919 · CARD_DISCARDED:8926 · CARD_PLAYED:8946 · SPELL_CAST:8955

