---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/engine.ts（10826行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲームエンジン本体。applyAction(state, action) で新しい状態を返す純粋な入口を持ち、

## トップレベル

- L122 **export** interface `ApplyResult`
- L127 **export** fn `applyAction`
- L131 fn `applyOne`
- L146 **export** class `IllegalAction`
- L148 interface `Response`
- L221 **export** fn `describeTrigger`
- L231 **export** interface `PendingEffectItem`
- L243 **export** fn `pendingEffectList`
- L269 fn `civAssignable`
- L286 fn `bindSubjectFilters`
- L320 fn `bindCondition`
- L327 fn `bindEvent`
- L363 fn `bindChosen`
- L372 **export** class `Ctx`
- L10821 **export** fn `cancelableSource`

## メソッド

- L385 `handle`
- L513 `manualMoveByRule`
- L553 `manual`
- L561 `nextPhase`
- L568 `enterPhase`
- L574 `runPhase`
- L723 `turnSwitch`
- L781 `chargeMana`
- L794 `auraAttached`
- L804 `playCard`
- L919 `picksOwnShields`
- L925 `playAlt`
- L945 `payAlt`
- L1035 `battleBonus`
- L1054 `attack`
- L1092 `respond`
- L1115 `run`
- L1151 `insertFront`
- L1155 `flushTriggers`
- L1176 `faceDownUntapped`
- L1180 `offerHandTriggers`
- L1237 `pickManaToUntap`
- L1253 `gateCandidates`
- L1260 `gateReady`
- L1270 `fireZoneGates`
- L1286 `execZoneGate`
- L1329 `addTrigger`
- L1334 `execPickTrigger`
- L1360 `takeResponse`
- L1367 `holdDiscard`
- L1380 `noteUse`
- L1385 `effectTasks`
- L1390 `exec`
- L3146 `hasShieldTrigger`
- L3152 `execShieldTrigger`
- L3212 `spellTriggerGranted`
- L3219 `chosenCount`
- L3226 `conditionalTrigger`
- L3235 `execAttackSwap`
- L3319 `carryAttackCount`
- L3328 `stackFromBattle`
- L3359 `execCommandUnseal`
- L3416 `finalField`
- L3422 `sealsLocked`
- L3431 `sealCard`
- L3450 `afterSealRemoved`
- L3478 `crossGear`
- L3485 `godLinkHeads`
- L3504 `linkGod`
- L3515 `checkForcedAttack`
- L3521 `gearFromUnder`
- L3538 `godHead`
- L3542 `execLeave`
- L4062 `payCandidates`
- L4124 `discardingPlayer`
- L4130 `execEffect`
- L8512 `useFree`
- L8559 `playFree`
- L8595 `becomeTopCreature`
- L8614 `execMove`
- L8756 `popTop`
- L8779 `faceUpShields`
- L8785 `removeFromShield`
- L8803 `placeOnShield`
- L8826 `putUnder`
- L8854 `deckLookReplaced`
- L8861 `underPlaced`
- L8867 `fireHyperspatialTriggers`
- L8882 `setTapped`
- L8891 `moveTo`
- L8901 `putEvolutionFree`
- L8948 `evolveTask`
- L8952 `putIntoBattle`
- L8974 `lookAtTop`
- L9142 `awakenLink`
- L9186 `equipEvolveLink`
- L9222 `splitGodLink`
- L9234 `unlink`
- L9256 `removeOwnSeals`
- L9291 `soulRaid`
- L9324 `stacked`
- L9332 `withTargets`
- L9529 `abilityTasks`
- L9545 `fireElementEntered`
- L9555 `doublesLeave`
- L9562 `turnTriggers`
- L9572 `superTriggerLocked`
- L9576 `triggerFrom`
- L9647 `addSimultaneousSubject`
- L9659 `untapCreature`
- L9675 `graveWatchers`
- L9679 `awake`
- L9684 `triggerOthers`
- L9692 `whoMatches`
- L9697 `emit`
- L10092 `random`
- L10098 `shuffle`
- L10113 `topOfDeck`
- L10118 `draw`
- L10180 `deckToGrave`
- L10190 `shieldStays`
- L10194 `moveCard`
- L10512 `deckLockedBy`
- L10517 `checkStateBased`
- L10582 `gameOver`
- L10608 `sendUnderToDeckBottom`
- L10623 `avertLossFromHand`
- L10646 `avertLossDestroySelf`
- L10701 `avertLossDestroyOwn`
- L10747 `avertLossUnder`
- L10763 `avertLoss`
- L10807 `name`
- L10815 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:389 · CROSS:391 · HYPERIZE:404 · CANCEL_EFFECT:413 · CONCEDE:423 · MANUAL_MOVE:426 · MANUAL_TAP:437 · MANUAL_DRAW:442 · MANUAL_SHUFFLE:447 · MANUAL_POWER:452 · MANUAL_LOG:457 · NEXT_PHASE:467 · END_TURN:470 · CHARGE_MANA:473 · PLAY_CARD:475 · ATTACK:478 · TAP_ABILITY:480

### runPhase
start:581 · draw:668 · end:678

### exec
phase:1393 · elseMana:1397 · costPick:1407 · turnSwitch:1429 · effect:1433 · denyTriggers:1470 · confirmOptional:1490 · castSpell:1510 · spellToGrave:1628 · enterBattle:1833 · leave:2226 · commandUnseal:2234 · attackSwap:2237 · attackSwapOrder:2240 · pickTrigger:2253 · stepTrigger:2256 · abilityEnd:2281 · kirifudash:2284 · attackEnd:2300 · linkRelease:2343 · hyperize:2361 · blockStep:2382 · attackResolve:2413 · directAttack:2442 · battle:2448 · battleWon:2689 · beforeBreak:2693 · breakShields:2705 · shieldTrigger:3123 · orderShieldTriggers:3126

### execLeave
stay:3686 · foeTopParity:3689 · discardSelf:3707 · effects:3710 · flipSource:3713 · foeBreaksShield:3719 · releaseCellToHyper:3723 · tapSource:3736 · tapSelf:3739 · underSource:3742 · millCheck:3745 · shedUnder:3757 · underToDeckBottom:3772 · gearBack:3782 · awakenSelf:3792 · unflip:3795 · shedTop:3809 · seal:3823 · escape:3832 · selfToMana:3842 · destroySelf:3845 · shieldToGrave:3848 · forbiddenCores:3863 · detachGear:3873 · faceUpShieldDown:3878 · faceUpShieldToGrave:3889 · avertCost:3907 · payCards:3940 · destroyOther:3979

### execEffect
draw:4140 · addManaFromDeck:4173 · addShieldFromDeck:4175 · choose:4183 · nextSummonDiscount:4188 · sealSelf:4199 · sealToDeckBottom:4202 · useTopIfNamed:4209 · eachChosen:4224 · openPack:4231 · swapShieldsDeck:4262 · castleToHand:4279 · enterOnCards:4294 · grSideways:4309 · grTopToMana:4316 · drawPerManaCivThenBottom:4323 · drawExtra:4331 · peekTopPlay:4334 · manaThenReveal:4346 · gStrikeUsed:4363 · kingCombine:4366 · gachinkoPlay:4378 · twinSpellsThenEnter:4400 · swapElementMana:4422 · markUsed:4449 · deckTopTo:4454 · revealUntilSameCost:4528 · discardRandom:4550 · discardSwap:4594 · faceDownShieldCards:4620 · topTwoAsShield:4630 · fightEach:4645 · payTopCard:4656 · paidSummon:4687 · searchEvolveOntoSource:4742 · revealTopMulticolor:4762 · kingSpellDone:4769 · destroyDuplicates:4773 · seal:4791 · repeatSummonTriggers:4795 · parityLock:4802 · stackTwo:4812 · linkGods:4834 · lockSpellCost:4858 · gachinkoRepeat:4868 · revealDistinctTypes:4900 · markUsed:4921 · lockSpellCiv:4924 · graveAuraByDestroyedCost:4941 · grTopToBottom:4958 · untapFormerUnder:4970 · underRandomToGrave:4974 · discardUnder:4988 · optional:5054 · opponentMay:5064 · sBack:5068 · ifChosen:5079 · repeat:5084 · chooseDest:5122 · revealTopAll:5142 · revealUntil:5169 · revealPairByDiscard:5233 · returnThisSpell:5243 · soulRelease:5246 · winIfLastUnder:5264 · extraTurnPerTop:5272 · moveUnderMany:5279 · revealTopLure:5315 · markCreature:5343 · swapShieldDeckTop:5347 · splitPiles:5374 · raceTopThree:5398 · tuckUnder:5428 · flipAll:5445 · flipChosenPsychic:5456 · lockCostOfChosen:5471 · hyperPerChosenCost:5482 · equipChosenWeapon:5487 · attachGear:5512 · buzzRenda:5542 · upToTimes:5582 · magibomber:5592 · attachSelfToAttacker:5626 · lookAttachAura:5631 · grPerOtherAura:5667 · moveAura:5676 · grPerExcess:5683 · recastSelf:5688 · kirikoSpells:5701 · jojoMax:5741 · magiFight:5749 · auraFromGrave:5755 · blockedFoeDown:5761 · revealUntilDestroySmaller:5766 · tapManaQuake:5777 · revealFoePickBury:5801 · budgetPutFromManaGrave:5816 · revealAllRacePutOne:5840 · holdInHyperspatial:5865 · returnHeld:5870 · equipFromHyper:5878 · chooseRace:5904 · revealSpellsUnderSelf:5926 · castSpellUnderSelf:5938 · sabakiZ:5956 · tamaseedsBecomeCreatures:5962 · zeronLink:5965 · zeronBirth:5974 · zeroFoePower:5988 · civBury:5991 · buryOrdered:6016 · voidChoice:6031 · voidPut:6067 · crossSelf:6080 · mustAttackDestroy:6082 · underShield:6089 · crossToEvent:6107 · recross:6111 · yobinionFor:6126 · evolveOntoSelf:6137 · launcherE:6164 · thrillingThree:6195 · lockAllBut:6203 · manual:6221 · extraTurn:6233 · foeTopCost:6240 · addRaceTurn:6249 · ifTopAll:6260 · flipAnyOwn:6267 · chosenOnTop:6278 · skipRestOfTurn:6283 · ownerTopOrBottom:6292 · chooseName:6305 · useOnce:6325 · zoneGate:6330 · dSwitchFlip:6332 · janken:6338 · evolvePerOwn:6377 · drawByIllustrator:6394 · putPerOwnCost:6408 · winGame:6417 · breakShields:6421 · selfAction:6424 · turnStatic:6488 · unlinkGod:6517 · playFree:6536 · cancelAttack:6555 · flipSelf:6565 · destroyTopCard:6589 · skipBattle:6607 · swapHandMana:6610 · redrawHand:6622 · splitFate:6632 · castSelfTwin:6663 · castOwnTwin:6668 · atNextTurnStart:6687 · atTurnEnd:6688 · useAbilityOf:6692 · godLink:6737 · godUnlink:6752 · swapGraveMana:6763 · shieldForce:6772 · dynamo:6788 · shieldPlus:6799 · handPlay:6841 · revealTopUse:6877 · ninjaChange:6967 · payMana:6987 · nextUseDiscount:6999 · reorderGr:7002 · peekTopVivid:7015 · auraFromMana:7033 · gatherAuras:7047 · moveAuraToOtherGr:7048 · destroyHostAfterBlock:7068 · revealDistinctRaces:7077 · chooseUntap:7097 · countOlUse:7110 · grSummon:7118 · afterAttack:7129 · unlockHyper:7137 · drawWhenDestroyed:7142 · protectBelowChosen:7146 · ownerChoose:7153 · deckSpellDuel:7165 · stealSpells:7194 · noUntapWhileSource:7216 · pickEachCivFromGrave:7221 · revealMatching:7241 · doubleNextEnterTrigger:7266 · borrowAbilities:7269 · bottomThenEvolveSelf:7277 · skipNextUntap:7287 · shuffleElement:7294 · chooseNumber:7307 · numberFromChosen:7317 · lookAtHand:7322 · tapOrUntap:7327 · millFoeUntilCreature:7345 · civPick:7367 · echoFoeHand:7402 · popcorn:7432 · duelistLink:7457 · foeManaZero:7485 · breakAllButChosen:7488 · markLeaveIfAttacked:7494 · openToAttack:7497 · lockPair:7500 · bottomAndRevive:7507 · revealPerHit:7524 · holdTappedBySource:7531 · unblockedDynamoBreak:7534 · revealSpellToCast:7538 · foePicksMyHand:7555 · deckSameNameForChosen:7567 · colorlessExtraBreak:7572 · revealPick:7579 · handUnderCreature:7609 · formerAurasToHand:7623 · grPickSummon:7626 · formerUnderToHand:7645 · foeBuryFaceUp:7649 · putDragheartCreature:7668 · announce:7684 · loseGame:7687 · putSelfFromHand:7690 · fight:7693 · fightPair:7702 · gachinko:7739 · flipShieldFace:7767 · destroyAttackTarget:7773 · uncrossAll:7778 · millDestroyCheaper:7782 · crossFormerGears:7791 · askDiscardShield:7798 · swapBlocker:7807 · gearAndHost:7815 · forceBlock:7825 · conditional:7834 · chooseOne:7839 · lookAtTop:7873 · pickAttackTarget:7876 · redirectAttack:7892 · putSelfOnto:7907 · becomeChosen:7920 · lockAttackUpToChosenCost:7929 · enterFromGrave:7936 · castManaTwins:7939 · mekuraidDone:7975 · powerMod:7981 · grantKeyword:8004 · move:8030 · foeTappedToPile:8036 · millUntil:8042 · ownerSacrifice:8052 · bounce:8057 · toHand:8058 · shieldToHand:8059 · graveyardToHand:8060 · toMana:8061 · toGraveyard:8062 · toShield:8063 · toDeckBottom:8064 · toDeckTop:8065 · putIntoBattle:8066 · destroy:8068 · ignoreStayThisTurn:8079 · tap:8082 · untap:8088 · turnFaceDown:8095 · putSelfIntoBattle:8100 · warpSummon:8107 · shuffleDeck:8119 · graveToDeckBottom:8126 · keepOneEachToDeck:8149 · graveyardToDeck:8200 · refreshHandShields:8231 · selfUnder:8262 · underOrShieldPile:8275 · revealTopUseOr:8323 · peekTopUse:8340 · revealTopCard:8375 · playRevealed:8432 · soulRaid:8456 · removeOwnSeals:8458 · equipEvolveLink:8460 · awakenLink:8463 · shieldGamble:8466 · playFromHandFree:8486

### execMove
abyss:8659 · battle:8668 · under:8688 · deckTop:8691 · deckBottom:8703 · shieldTop:8705

### emit
CARD_DRAWN:9703 · CREATURE_SUMMONED:9709 · CREATURE_DESTROYED:9803 · CARD_MOVED:9854 · CREATURE_LEFT:9894 · ATTACK_DECLARED:9906 · CREATURE_TAPPED:9937 · SHIELD_LEFT:9952 · UNDER_LEFT:9967 · CARD_TARGETED:9974 · BLOCKED:9981 · BATTLE_WON:9995 · TURN_STARTED:10012 · TURN_ENDED:10015 · BROKE_SHIELDS:10018 · SHIELD_BROKEN:10026 · SHIELD_ADDED:10031 · CARD_DISCARDED:10038 · CARD_PLAYED:10065 · SPELL_CAST:10075

