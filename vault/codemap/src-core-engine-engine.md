---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/engine.ts（10785行）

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
- L10780 **export** fn `cancelableSource`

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
- L3115 `hasShieldTrigger`
- L3121 `execShieldTrigger`
- L3181 `spellTriggerGranted`
- L3188 `chosenCount`
- L3195 `conditionalTrigger`
- L3204 `execAttackSwap`
- L3288 `carryAttackCount`
- L3297 `stackFromBattle`
- L3328 `execCommandUnseal`
- L3385 `finalField`
- L3391 `sealsLocked`
- L3400 `sealCard`
- L3419 `afterSealRemoved`
- L3447 `crossGear`
- L3454 `godLinkHeads`
- L3473 `linkGod`
- L3484 `checkForcedAttack`
- L3490 `gearFromUnder`
- L3507 `godHead`
- L3511 `execLeave`
- L4031 `payCandidates`
- L4093 `discardingPlayer`
- L4099 `execEffect`
- L8479 `useFree`
- L8526 `playFree`
- L8562 `becomeTopCreature`
- L8581 `execMove`
- L8723 `popTop`
- L8746 `faceUpShields`
- L8752 `removeFromShield`
- L8770 `placeOnShield`
- L8793 `putUnder`
- L8821 `deckLookReplaced`
- L8828 `underPlaced`
- L8834 `fireHyperspatialTriggers`
- L8849 `setTapped`
- L8858 `moveTo`
- L8868 `putEvolutionFree`
- L8915 `evolveTask`
- L8919 `putIntoBattle`
- L8941 `lookAtTop`
- L9109 `awakenLink`
- L9153 `equipEvolveLink`
- L9189 `splitGodLink`
- L9201 `unlink`
- L9223 `removeOwnSeals`
- L9258 `soulRaid`
- L9291 `stacked`
- L9299 `withTargets`
- L9496 `abilityTasks`
- L9512 `fireElementEntered`
- L9522 `doublesLeave`
- L9529 `turnTriggers`
- L9539 `superTriggerLocked`
- L9543 `triggerFrom`
- L9613 `addSimultaneousSubject`
- L9625 `untapCreature`
- L9641 `graveWatchers`
- L9645 `awake`
- L9650 `triggerOthers`
- L9658 `whoMatches`
- L9663 `emit`
- L10056 `random`
- L10062 `shuffle`
- L10077 `topOfDeck`
- L10082 `draw`
- L10144 `deckToGrave`
- L10154 `shieldStays`
- L10158 `moveCard`
- L10471 `deckLockedBy`
- L10476 `checkStateBased`
- L10541 `gameOver`
- L10567 `sendUnderToDeckBottom`
- L10582 `avertLossFromHand`
- L10605 `avertLossDestroySelf`
- L10660 `avertLossDestroyOwn`
- L10706 `avertLossUnder`
- L10722 `avertLoss`
- L10766 `name`
- L10774 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:389 · CROSS:391 · HYPERIZE:404 · CANCEL_EFFECT:413 · CONCEDE:423 · MANUAL_MOVE:426 · MANUAL_TAP:437 · MANUAL_DRAW:442 · MANUAL_SHUFFLE:447 · MANUAL_POWER:452 · MANUAL_LOG:457 · NEXT_PHASE:467 · END_TURN:470 · CHARGE_MANA:473 · PLAY_CARD:475 · ATTACK:478 · TAP_ABILITY:480

### runPhase
start:581 · draw:668 · end:678

### exec
phase:1393 · elseMana:1397 · costPick:1407 · turnSwitch:1429 · effect:1433 · denyTriggers:1470 · confirmOptional:1490 · castSpell:1510 · spellToGrave:1628 · enterBattle:1827 · leave:2220 · commandUnseal:2228 · attackSwap:2231 · attackSwapOrder:2234 · pickTrigger:2247 · stepTrigger:2250 · abilityEnd:2275 · kirifudash:2278 · attackEnd:2294 · linkRelease:2337 · hyperize:2355 · blockStep:2376 · attackResolve:2407 · directAttack:2436 · battle:2442 · battleWon:2683 · beforeBreak:2687 · breakShields:2699 · shieldTrigger:3092 · orderShieldTriggers:3095

### execLeave
stay:3655 · foeTopParity:3658 · discardSelf:3676 · effects:3679 · flipSource:3682 · foeBreaksShield:3688 · releaseCellToHyper:3692 · tapSource:3705 · tapSelf:3708 · underSource:3711 · millCheck:3714 · shedUnder:3726 · underToDeckBottom:3741 · gearBack:3751 · awakenSelf:3761 · unflip:3764 · shedTop:3778 · seal:3792 · escape:3801 · selfToMana:3811 · destroySelf:3814 · shieldToGrave:3817 · forbiddenCores:3832 · detachGear:3842 · faceUpShieldDown:3847 · faceUpShieldToGrave:3858 · avertCost:3876 · payCards:3909 · destroyOther:3948

### execEffect
draw:4109 · addManaFromDeck:4142 · addShieldFromDeck:4144 · choose:4152 · nextSummonDiscount:4157 · sealSelf:4168 · sealToDeckBottom:4171 · useTopIfNamed:4178 · eachChosen:4193 · openPack:4200 · swapShieldsDeck:4231 · castleToHand:4248 · enterOnCards:4263 · grSideways:4278 · grTopToMana:4285 · drawPerManaCivThenBottom:4292 · drawExtra:4300 · peekTopPlay:4303 · manaThenReveal:4315 · gStrikeUsed:4332 · kingCombine:4335 · gachinkoPlay:4347 · twinSpellsThenEnter:4369 · swapElementMana:4391 · markUsed:4418 · deckTopTo:4423 · revealUntilSameCost:4496 · discardRandom:4518 · discardSwap:4562 · faceDownShieldCards:4588 · topTwoAsShield:4598 · fightEach:4613 · payTopCard:4624 · paidSummon:4655 · searchEvolveOntoSource:4710 · revealTopMulticolor:4730 · kingSpellDone:4737 · destroyDuplicates:4741 · seal:4759 · repeatSummonTriggers:4763 · parityLock:4770 · stackTwo:4780 · linkGods:4802 · lockSpellCost:4826 · gachinkoRepeat:4836 · revealDistinctTypes:4868 · markUsed:4889 · lockSpellCiv:4892 · graveAuraByDestroyedCost:4909 · grTopToBottom:4926 · untapFormerUnder:4938 · underRandomToGrave:4942 · discardUnder:4956 · optional:5022 · opponentMay:5032 · sBack:5036 · ifChosen:5047 · repeat:5052 · chooseDest:5090 · revealTopAll:5110 · revealUntil:5137 · revealPairByDiscard:5200 · returnThisSpell:5210 · soulRelease:5213 · winIfLastUnder:5231 · extraTurnPerTop:5239 · moveUnderMany:5246 · revealTopLure:5282 · markCreature:5310 · swapShieldDeckTop:5314 · splitPiles:5341 · raceTopThree:5365 · tuckUnder:5395 · flipAll:5412 · flipChosenPsychic:5423 · lockCostOfChosen:5438 · hyperPerChosenCost:5449 · equipChosenWeapon:5454 · attachGear:5479 · buzzRenda:5509 · upToTimes:5549 · magibomber:5559 · attachSelfToAttacker:5593 · lookAttachAura:5598 · grPerOtherAura:5634 · moveAura:5643 · grPerExcess:5650 · recastSelf:5655 · kirikoSpells:5668 · jojoMax:5708 · magiFight:5716 · auraFromGrave:5722 · blockedFoeDown:5728 · revealUntilDestroySmaller:5733 · tapManaQuake:5744 · revealFoePickBury:5768 · budgetPutFromManaGrave:5783 · revealAllRacePutOne:5807 · holdInHyperspatial:5832 · returnHeld:5837 · equipFromHyper:5845 · chooseRace:5871 · revealSpellsUnderSelf:5893 · castSpellUnderSelf:5905 · sabakiZ:5923 · tamaseedsBecomeCreatures:5929 · zeronLink:5932 · zeronBirth:5941 · zeroFoePower:5955 · civBury:5958 · buryOrdered:5983 · voidChoice:5998 · voidPut:6034 · crossSelf:6047 · mustAttackDestroy:6049 · underShield:6056 · crossToEvent:6074 · recross:6078 · yobinionFor:6093 · evolveOntoSelf:6104 · launcherE:6131 · thrillingThree:6162 · lockAllBut:6170 · manual:6188 · extraTurn:6200 · foeTopCost:6207 · addRaceTurn:6216 · ifTopAll:6227 · flipAnyOwn:6234 · chosenOnTop:6245 · skipRestOfTurn:6250 · ownerTopOrBottom:6259 · chooseName:6272 · useOnce:6292 · zoneGate:6297 · dSwitchFlip:6299 · janken:6305 · evolvePerOwn:6344 · drawByIllustrator:6361 · putPerOwnCost:6375 · winGame:6384 · breakShields:6388 · selfAction:6391 · turnStatic:6455 · unlinkGod:6484 · playFree:6503 · cancelAttack:6522 · flipSelf:6532 · destroyTopCard:6556 · skipBattle:6574 · swapHandMana:6577 · redrawHand:6589 · splitFate:6599 · castSelfTwin:6630 · castOwnTwin:6635 · atNextTurnStart:6654 · atTurnEnd:6655 · useAbilityOf:6659 · godLink:6704 · godUnlink:6719 · swapGraveMana:6730 · shieldForce:6739 · dynamo:6755 · shieldPlus:6766 · handPlay:6808 · revealTopUse:6844 · ninjaChange:6934 · payMana:6954 · nextUseDiscount:6966 · reorderGr:6969 · peekTopVivid:6982 · auraFromMana:7000 · gatherAuras:7014 · moveAuraToOtherGr:7015 · destroyHostAfterBlock:7035 · revealDistinctRaces:7044 · chooseUntap:7064 · countOlUse:7077 · grSummon:7085 · afterAttack:7096 · unlockHyper:7104 · drawWhenDestroyed:7109 · protectBelowChosen:7113 · ownerChoose:7120 · deckSpellDuel:7132 · stealSpells:7161 · noUntapWhileSource:7183 · pickEachCivFromGrave:7188 · revealMatching:7208 · doubleNextEnterTrigger:7233 · borrowAbilities:7236 · bottomThenEvolveSelf:7244 · skipNextUntap:7254 · shuffleElement:7261 · chooseNumber:7274 · numberFromChosen:7284 · lookAtHand:7289 · tapOrUntap:7294 · millFoeUntilCreature:7312 · civPick:7334 · echoFoeHand:7369 · popcorn:7399 · duelistLink:7424 · foeManaZero:7452 · breakAllButChosen:7455 · markLeaveIfAttacked:7461 · openToAttack:7464 · lockPair:7467 · bottomAndRevive:7474 · revealPerHit:7491 · holdTappedBySource:7498 · unblockedDynamoBreak:7501 · revealSpellToCast:7505 · foePicksMyHand:7522 · deckSameNameForChosen:7534 · colorlessExtraBreak:7539 · revealPick:7546 · handUnderCreature:7576 · formerAurasToHand:7590 · grPickSummon:7593 · formerUnderToHand:7612 · foeBuryFaceUp:7616 · putDragheartCreature:7635 · announce:7651 · loseGame:7654 · putSelfFromHand:7657 · fight:7660 · fightPair:7669 · gachinko:7706 · flipShieldFace:7734 · destroyAttackTarget:7740 · uncrossAll:7745 · millDestroyCheaper:7749 · crossFormerGears:7758 · askDiscardShield:7765 · swapBlocker:7774 · gearAndHost:7782 · forceBlock:7792 · conditional:7801 · chooseOne:7806 · lookAtTop:7840 · pickAttackTarget:7843 · redirectAttack:7859 · putSelfOnto:7874 · becomeChosen:7887 · lockAttackUpToChosenCost:7896 · enterFromGrave:7903 · castManaTwins:7906 · mekuraidDone:7942 · powerMod:7948 · grantKeyword:7971 · move:7997 · foeTappedToPile:8003 · millUntil:8009 · ownerSacrifice:8019 · bounce:8024 · toHand:8025 · shieldToHand:8026 · graveyardToHand:8027 · toMana:8028 · toGraveyard:8029 · toShield:8030 · toDeckBottom:8031 · toDeckTop:8032 · putIntoBattle:8033 · destroy:8035 · ignoreStayThisTurn:8046 · tap:8049 · untap:8055 · turnFaceDown:8062 · putSelfIntoBattle:8067 · warpSummon:8074 · shuffleDeck:8086 · graveToDeckBottom:8093 · keepOneEachToDeck:8116 · graveyardToDeck:8167 · refreshHandShields:8198 · selfUnder:8229 · underOrShieldPile:8242 · revealTopUseOr:8290 · peekTopUse:8307 · revealTopCard:8342 · playRevealed:8399 · soulRaid:8423 · removeOwnSeals:8425 · equipEvolveLink:8427 · awakenLink:8430 · shieldGamble:8433 · playFromHandFree:8453

### execMove
abyss:8626 · battle:8635 · under:8655 · deckTop:8658 · deckBottom:8670 · shieldTop:8672

### emit
CARD_DRAWN:9669 · CREATURE_SUMMONED:9675 · CREATURE_DESTROYED:9769 · CARD_MOVED:9820 · CREATURE_LEFT:9859 · ATTACK_DECLARED:9871 · CREATURE_TAPPED:9902 · SHIELD_LEFT:9917 · UNDER_LEFT:9932 · CARD_TARGETED:9939 · BLOCKED:9946 · BATTLE_WON:9960 · TURN_STARTED:9976 · TURN_ENDED:9979 · BROKE_SHIELDS:9982 · SHIELD_BROKEN:9990 · SHIELD_ADDED:9995 · CARD_DISCARDED:10002 · CARD_PLAYED:10029 · SPELL_CAST:10039

