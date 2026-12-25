---
tags: [codemap, generated]
generated: 2026-12-25
---
# src/core/engine/engine.ts（11013行）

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
- L324 fn `bindCondition`
- L331 fn `bindEvent`
- L367 fn `bindChosen`
- L376 **export** class `Ctx`
- L11008 **export** fn `cancelableSource`

## メソッド

- L389 `handle`
- L517 `manualMoveByRule`
- L557 `manual`
- L565 `nextPhase`
- L572 `enterPhase`
- L578 `runPhase`
- L727 `turnSwitch`
- L787 `chargeMana`
- L800 `auraAttached`
- L810 `playCard`
- L925 `picksOwnShields`
- L931 `playAlt`
- L951 `payAlt`
- L1041 `battleBonus`
- L1060 `attack`
- L1098 `respond`
- L1121 `run`
- L1157 `insertFront`
- L1161 `flushTriggers`
- L1182 `faceDownUntapped`
- L1186 `offerHandTriggers`
- L1243 `pickManaToUntap`
- L1259 `gateCandidates`
- L1266 `gateReady`
- L1276 `fireZoneGates`
- L1292 `execZoneGate`
- L1336 `gachinkoCost`
- L1341 `gachinkoBottom`
- L1347 `addTrigger`
- L1352 `execPickTrigger`
- L1378 `takeResponse`
- L1385 `holdDiscard`
- L1398 `noteUse`
- L1403 `effectTasks`
- L1408 `exec`
- L3176 `hasShieldTrigger`
- L3182 `execShieldTrigger`
- L3242 `spellTriggerGranted`
- L3249 `chosenCount`
- L3256 `conditionalTrigger`
- L3265 `execAttackSwap`
- L3349 `carryAttackCount`
- L3358 `stackFromBattle`
- L3389 `execCommandUnseal`
- L3446 `finalField`
- L3452 `sealsLocked`
- L3461 `sealCard`
- L3480 `afterSealRemoved`
- L3508 `crossGear`
- L3515 `godLinkHeads`
- L3534 `linkGod`
- L3545 `checkForcedAttack`
- L3551 `gearFromUnder`
- L3568 `godHead`
- L3572 `execLeave`
- L4098 `payCandidates`
- L4161 `discardingPlayer`
- L4167 `execEffect`
- L8644 `useFree`
- L8691 `playFree`
- L8727 `becomeTopCreature`
- L8746 `execMove`
- L8888 `popTop`
- L8911 `faceUpShields`
- L8917 `removeFromShield`
- L8935 `placeOnShield`
- L8958 `putUnder`
- L8986 `deckLookReplaced`
- L8993 `underPlaced`
- L8999 `fireHyperspatialTriggers`
- L9014 `setTapped`
- L9023 `moveTo`
- L9033 `putEvolutionFree`
- L9080 `evolveTask`
- L9084 `putIntoBattle`
- L9106 `lookAtTop`
- L9275 `awakenLink`
- L9319 `equipEvolveLink`
- L9355 `splitGodLink`
- L9367 `unlink`
- L9389 `removeOwnSeals`
- L9424 `soulRaid`
- L9457 `stacked`
- L9465 `withTargets`
- L9663 `abilityTasks`
- L9679 `fireElementEntered`
- L9689 `doublesLeave`
- L9696 `turnTriggers`
- L9706 `superTriggerLocked`
- L9710 `triggerFrom`
- L9799 `addSimultaneousSubject`
- L9811 `untapCreature`
- L9827 `graveWatchers`
- L9831 `awake`
- L9836 `triggerOthers`
- L9844 `whoMatches`
- L9849 `emit`
- L10240 `random`
- L10246 `shuffle`
- L10261 `shuffled`
- L10271 `topOfDeck`
- L10276 `draw`
- L10338 `deckToGrave`
- L10348 `shieldStays`
- L10352 `gachinkoWonBy`
- L10359 `tapPay`
- L10367 `moveCard`
- L10703 `deckLockedBy`
- L10708 `checkStateBased`
- L10773 `gameOver`
- L10799 `sendUnderToDeckBottom`
- L10814 `avertLossFromHand`
- L10837 `avertLossDestroySelf`
- L10892 `avertLossDestroyOwn`
- L10938 `avertLossUnder`
- L10954 `avertLoss`
- L10994 `name`
- L11002 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:393 · CROSS:395 · HYPERIZE:408 · CANCEL_EFFECT:417 · CONCEDE:427 · MANUAL_MOVE:430 · MANUAL_TAP:441 · MANUAL_DRAW:446 · MANUAL_SHUFFLE:451 · MANUAL_POWER:456 · MANUAL_LOG:461 · NEXT_PHASE:471 · END_TURN:474 · CHARGE_MANA:477 · PLAY_CARD:479 · ATTACK:482 · TAP_ABILITY:484

### runPhase
start:585 · draw:672 · end:682

### exec
phase:1411 · elseMana:1415 · costPick:1425 · turnSwitch:1447 · effect:1451 · denyTriggers:1488 · confirmOptional:1508 · castSpell:1528 · spellToGrave:1646 · enterBattle:1852 · leave:2247 · commandUnseal:2255 · attackSwap:2258 · attackSwapOrder:2261 · pickTrigger:2274 · stepTrigger:2277 · abilityEnd:2302 · kirifudash:2305 · attackEnd:2321 · linkRelease:2364 · hyperize:2382 · blockStep:2403 · attackResolve:2434 · directAttack:2463 · battle:2469 · battleWon:2715 · beforeBreak:2719 · breakShields:2731 · shieldTrigger:3153 · orderShieldTriggers:3156

### execLeave
stay:3716 · foeTopParity:3719 · discardSelf:3737 · effects:3740 · flipSource:3743 · foeBreaksShield:3749 · releaseCellToHyper:3753 · tapSource:3766 · tapSelf:3769 · underSource:3772 · millCheck:3775 · shedUnder:3787 · underToDeckBottom:3802 · gearBack:3812 · awakenSelf:3822 · unflip:3825 · shedTop:3839 · seal:3853 · escape:3862 · selfToMana:3872 · destroySelf:3875 · shieldToGrave:3878 · forbiddenCores:3893 · detachGear:3903 · faceUpShieldDown:3908 · faceUpShieldToGrave:3919 · avertCost:3937 · payCards:3970 · destroyOther:4010

### execEffect
draw:4177 · addManaFromDeck:4210 · addShieldFromDeck:4212 · choose:4220 · nextSummonDiscount:4225 · sealSelf:4236 · sealToDeckBottom:4239 · useTopIfNamed:4246 · eachChosen:4261 · openPack:4268 · swapShieldsDeck:4299 · castleToHand:4316 · enterOnCards:4331 · grSideways:4346 · grTopToMana:4353 · drawPerManaCivThenBottom:4360 · drawExtra:4368 · peekTopPlay:4371 · manaThenReveal:4383 · gStrikeUsed:4400 · kingCombine:4403 · gachinkoPlay:4419 · twinSpellsThenEnter:4441 · swapElementMana:4463 · markUsed:4490 · deckTopTo:4495 · revealUntilSameCost:4569 · discardRandom:4591 · discardSwap:4636 · faceDownShieldCards:4662 · topTwoAsShield:4672 · fightEach:4687 · offerTrigger:4698 · payTopCard:4701 · paidSummon:4733 · searchEvolveOntoSource:4788 · revealTopMulticolor:4808 · kingSpellDone:4815 · destroyDuplicates:4819 · seal:4837 · repeatSummonTriggers:4841 · parityLock:4848 · stackTwo:4858 · linkGods:4880 · lockSpellCost:4904 · gachinkoRepeat:4914 · revealDistinctTypes:4948 · markUsed:4969 · lockSpellCiv:4972 · graveAuraByDestroyedCost:4989 · grTopToBottom:5006 · untapFormerUnder:5018 · underRandomToGrave:5022 · discardUnder:5036 · optional:5102 · opponentMay:5112 · sBack:5116 · ifChosen:5127 · repeat:5132 · chooseDest:5174 · revealTopAll:5194 · revealUntil:5221 · revealPairByDiscard:5289 · returnThisSpell:5299 · soulRelease:5305 · winIfLastUnder:5323 · extraTurnPerTop:5331 · moveUnderMany:5338 · revealTopLure:5374 · markCreature:5402 · swapShieldDeckTop:5406 · splitPiles:5433 · raceTopThree:5457 · tuckUnder:5487 · flipAll:5504 · flipChosenPsychic:5515 · lockCostOfChosen:5530 · hyperPerChosenCost:5541 · equipChosenWeapon:5546 · attachGear:5571 · buzzRenda:5601 · upToTimes:5641 · magibomber:5651 · attachSelfToAttacker:5685 · lookAttachAura:5690 · grPerOtherAura:5726 · moveAura:5735 · grPerExcess:5742 · recastSelf:5747 · kirikoSpells:5760 · jojoMax:5800 · magiFight:5808 · auraFromGrave:5814 · blockedFoeDown:5820 · revealUntilDestroySmaller:5825 · tapManaQuake:5836 · revealFoePickBury:5860 · budgetPutFromManaGrave:5875 · revealAllRacePutOne:5899 · holdInHyperspatial:5924 · returnHeld:5929 · equipFromHyper:5937 · chooseRace:5963 · revealSpellsUnderSelf:5985 · castSpellUnderSelf:5997 · sabakiZ:6015 · tamaseedsBecomeCreatures:6021 · zeronLink:6024 · zeronBirth:6033 · zeroFoePower:6047 · civBury:6050 · buryOrdered:6075 · voidChoice:6090 · voidPut:6126 · crossSelf:6139 · mustAttackDestroy:6141 · underShield:6148 · crossToEvent:6166 · recross:6170 · yobinionFor:6185 · evolveOntoSelf:6196 · launcherE:6223 · returnBattlers:6254 · stripAllUnder:6260 · shuffleShields:6270 · returnUnderOfChosen:6282 · deckUnderChosen:6292 · thrillingThree:6305 · lockAllBut:6313 · manual:6331 · extraTurn:6343 · foeTopCost:6350 · addCivTurn:6359 · addRaceTurn:6363 · ifTopAll:6374 · flipAnyOwn:6381 · chosenOnTop:6392 · skipRestOfTurn:6397 · ownerTopOrBottom:6406 · chooseName:6419 · useOnce:6439 · zoneGate:6444 · dSwitchFlip:6446 · janken:6452 · evolvePerOwn:6491 · drawByIllustrator:6508 · putPerOwnCost:6522 · winGame:6531 · breakShields:6535 · doubleAttackTriggers:6538 · selfAction:6542 · turnStatic:6606 · unlinkGod:6635 · playFree:6654 · cancelAttack:6673 · flipSelf:6683 · destroyTopCard:6707 · skipBattle:6725 · swapHandMana:6728 · redrawHand:6740 · splitFate:6750 · castSelfTwin:6781 · castOwnTwin:6786 · atNextTurnStart:6805 · atTurnEnd:6806 · useAbilityOf:6810 · godLink:6855 · godUnlink:6870 · swapGraveMana:6881 · shieldForce:6890 · dynamo:6906 · shieldPlus:6917 · handPlay:6959 · revealTopUse:6995 · ninjaChange:7085 · payMana:7105 · nextUseDiscount:7117 · reorderGr:7120 · peekTopVivid:7133 · auraFromMana:7151 · gatherAuras:7165 · moveAuraToOtherGr:7166 · destroyHostAfterBlock:7186 · revealDistinctRaces:7195 · chooseUntap:7215 · countOlUse:7228 · grSummon:7236 · afterAttack:7247 · unlockHyper:7255 · drawWhenDestroyed:7260 · protectBelowChosen:7264 · ownerChoose:7271 · deckSpellDuel:7283 · stealSpells:7312 · noUntapWhileSource:7334 · pickEachCivFromGrave:7339 · revealMatching:7359 · doubleNextEnterTrigger:7384 · borrowAbilities:7387 · bottomThenEvolveSelf:7395 · skipNextUntap:7405 · shuffleElement:7412 · chooseNumber:7425 · numberFromChosen:7435 · lookAtHand:7440 · tapOrUntap:7445 · millFoeUntilCreature:7463 · civPick:7485 · echoFoeHand:7520 · popcorn:7550 · duelistLink:7575 · foeManaZero:7603 · breakAllButChosen:7606 · markLeaveIfAttacked:7612 · openToAttack:7615 · lockPair:7618 · bottomAndRevive:7625 · revealPerHit:7642 · holdTappedBySource:7649 · unblockedDynamoBreak:7652 · revealSpellToCast:7656 · foePicksMyHand:7673 · deckSameNameForChosen:7685 · colorlessExtraBreak:7690 · revealPick:7697 · handUnderCreature:7727 · formerAurasToHand:7741 · grPickSummon:7744 · formerUnderToHand:7763 · foeBuryFaceUp:7767 · putDragheartCreature:7786 · announce:7802 · loseGame:7805 · putSelfFromHand:7808 · fight:7811 · fightPair:7820 · gachinko:7857 · flipShieldFace:7886 · destroyAttackTarget:7892 · uncrossAll:7897 · millDestroyCheaper:7901 · crossFormerGears:7910 · askDiscardShield:7917 · swapBlocker:7926 · gearAndHost:7934 · forceBlock:7944 · conditional:7953 · chooseOne:7958 · lookAtTop:7992 · pickAttackTarget:7995 · redirectAttack:8011 · putSelfOnto:8026 · becomeChosen:8039 · lockAttackUpToChosenCost:8048 · enterFromGrave:8055 · castManaTwins:8058 · mekuraidDone:8094 · powerMod:8100 · grantKeyword:8123 · move:8149 · foeTappedToPile:8155 · millUntil:8161 · ownerSacrifice:8171 · bounce:8176 · toHand:8177 · shieldToHand:8178 · graveyardToHand:8179 · toMana:8180 · toGraveyard:8181 · toShield:8182 · toDeckBottom:8183 · toDeckTop:8184 · putIntoBattle:8185 · destroy:8187 · ignoreStayThisTurn:8198 · tap:8201 · untap:8208 · turnFaceDown:8215 · putSelfIntoBattle:8220 · warpSummon:8227 · shuffleDeck:8239 · graveToDeckBottom:8246 · keepOneEachToDeck:8269 · graveyardToDeck:8320 · refreshHandShields:8351 · selfUnder:8382 · underOrShieldPile:8395 · revealTopUseOr:8443 · peekTopUse:8460 · powerPerTop:8495 · revealTopCard:8502 · playRevealed:8564 · soulRaid:8588 · removeOwnSeals:8590 · equipEvolveLink:8592 · awakenLink:8595 · shieldGamble:8598 · playFromHandFree:8618

### execMove
abyss:8791 · battle:8800 · under:8820 · deckTop:8823 · deckBottom:8835 · shieldTop:8837

### emit
CARD_DRAWN:9855 · CREATURE_SUMMONED:9861 · CREATURE_DESTROYED:9955 · CARD_MOVED:10006 · CREATURE_LEFT:10046 · ATTACK_DECLARED:10058 · CREATURE_TAPPED:10089 · SHIELD_LEFT:10104 · UNDER_LEFT:10119 · CARD_TARGETED:10126 · BLOCKED:10133 · BATTLE_WON:10142 · TURN_STARTED:10160 · TURN_ENDED:10163 · BROKE_SHIELDS:10166 · SHIELD_BROKEN:10174 · SHIELD_ADDED:10179 · CARD_DISCARDED:10186 · CARD_PLAYED:10213 · SPELL_CAST:10223

