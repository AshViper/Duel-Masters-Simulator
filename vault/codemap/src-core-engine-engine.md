---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/engine.ts（10341行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲームエンジン本体。applyAction(state, action) で新しい状態を返す純粋な入口を持ち、

## トップレベル

- L120 **export** interface `ApplyResult`
- L125 **export** fn `applyAction`
- L129 fn `applyOne`
- L144 **export** class `IllegalAction`
- L146 interface `Response`
- L218 **export** fn `describeTrigger`
- L228 **export** interface `PendingEffectItem`
- L240 **export** fn `pendingEffectList`
- L266 fn `civAssignable`
- L283 fn `bindSubjectFilters`
- L317 fn `bindCondition`
- L324 fn `bindEvent`
- L359 fn `bindChosen`
- L368 **export** class `Ctx`
- L10336 **export** fn `cancelableSource`

## メソッド

- L381 `handle`
- L506 `manualMoveByRule`
- L546 `manual`
- L554 `nextPhase`
- L561 `enterPhase`
- L567 `runPhase`
- L716 `turnSwitch`
- L774 `chargeMana`
- L787 `auraAttached`
- L797 `playCard`
- L911 `picksOwnShields`
- L917 `playAlt`
- L937 `payAlt`
- L1027 `battleBonus`
- L1046 `attack`
- L1084 `respond`
- L1107 `run`
- L1143 `insertFront`
- L1147 `flushTriggers`
- L1168 `faceDownUntapped`
- L1172 `offerHandTriggers`
- L1229 `pickManaToUntap`
- L1245 `gateCandidates`
- L1252 `gateReady`
- L1262 `fireZoneGates`
- L1278 `execZoneGate`
- L1321 `addTrigger`
- L1326 `execPickTrigger`
- L1352 `takeResponse`
- L1359 `holdDiscard`
- L1372 `noteUse`
- L1377 `effectTasks`
- L1382 `exec`
- L2942 `hasShieldTrigger`
- L2948 `execShieldTrigger`
- L3008 `spellTriggerGranted`
- L3015 `chosenCount`
- L3022 `conditionalTrigger`
- L3031 `execAttackSwap`
- L3115 `carryAttackCount`
- L3124 `stackFromBattle`
- L3155 `execCommandUnseal`
- L3212 `finalField`
- L3218 `sealsLocked`
- L3227 `sealCard`
- L3246 `afterSealRemoved`
- L3274 `crossGear`
- L3281 `godLinkHeads`
- L3298 `linkGod`
- L3309 `checkForcedAttack`
- L3315 `gearFromUnder`
- L3332 `godHead`
- L3336 `execLeave`
- L3847 `payCandidates`
- L3903 `execEffect`
- L8093 `useFree`
- L8140 `playFree`
- L8176 `becomeTopCreature`
- L8195 `execMove`
- L8337 `popTop`
- L8360 `faceUpShields`
- L8366 `removeFromShield`
- L8384 `placeOnShield`
- L8407 `putUnder`
- L8435 `deckLookReplaced`
- L8442 `underPlaced`
- L8448 `fireHyperspatialTriggers`
- L8463 `setTapped`
- L8472 `moveTo`
- L8482 `putEvolutionFree`
- L8529 `evolveTask`
- L8533 `putIntoBattle`
- L8555 `lookAtTop`
- L8713 `awakenLink`
- L8757 `equipEvolveLink`
- L8792 `unlink`
- L8814 `removeOwnSeals`
- L8849 `soulRaid`
- L8882 `stacked`
- L8890 `withTargets`
- L9070 `abilityTasks`
- L9086 `fireElementEntered`
- L9096 `doublesLeave`
- L9103 `turnTriggers`
- L9113 `superTriggerLocked`
- L9117 `triggerFrom`
- L9187 `addSimultaneousSubject`
- L9199 `untapCreature`
- L9215 `graveWatchers`
- L9219 `awake`
- L9224 `triggerOthers`
- L9232 `whoMatches`
- L9237 `emit`
- L9628 `random`
- L9634 `shuffle`
- L9649 `topOfDeck`
- L9654 `draw`
- L9716 `deckToGrave`
- L9726 `shieldStays`
- L9730 `moveCard`
- L10036 `deckLockedBy`
- L10041 `checkStateBased`
- L10106 `gameOver`
- L10132 `sendUnderToDeckBottom`
- L10147 `avertLossFromHand`
- L10170 `avertLossDestroySelf`
- L10216 `avertLossDestroyOwn`
- L10262 `avertLossUnder`
- L10278 `avertLoss`
- L10322 `name`
- L10330 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:385 · CROSS:387 · HYPERIZE:400 · CANCEL_EFFECT:409 · CONCEDE:419 · MANUAL_MOVE:422 · MANUAL_TAP:433 · MANUAL_DRAW:438 · MANUAL_SHUFFLE:443 · MANUAL_POWER:448 · MANUAL_LOG:453 · NEXT_PHASE:463 · END_TURN:466 · CHARGE_MANA:469 · PLAY_CARD:471 · ATTACK:474 · TAP_ABILITY:476

### runPhase
start:574 · draw:661 · end:671

### exec
phase:1385 · elseMana:1389 · costPick:1399 · turnSwitch:1421 · effect:1425 · denyTriggers:1454 · confirmOptional:1474 · castSpell:1494 · spellToGrave:1597 · enterBattle:1784 · leave:2146 · commandUnseal:2149 · attackSwap:2152 · attackSwapOrder:2155 · pickTrigger:2168 · stepTrigger:2171 · abilityEnd:2196 · kirifudash:2199 · attackEnd:2215 · linkRelease:2258 · hyperize:2276 · blockStep:2297 · attackResolve:2328 · directAttack:2357 · battle:2363 · battleWon:2563 · beforeBreak:2567 · breakShields:2575 · shieldTrigger:2919 · orderShieldTriggers:2922

### execLeave
stay:3479 · foeTopParity:3482 · effects:3500 · flipSource:3503 · foeBreaksShield:3509 · releaseCellToHyper:3513 · tapSource:3526 · tapSelf:3529 · millCheck:3532 · shedUnder:3544 · underToDeckBottom:3559 · gearBack:3569 · awakenSelf:3579 · unflip:3582 · shedTop:3596 · seal:3610 · escape:3619 · selfToMana:3629 · destroySelf:3632 · shieldToGrave:3635 · forbiddenCores:3650 · detachGear:3660 · faceUpShieldDown:3665 · faceUpShieldToGrave:3676 · avertCost:3694 · payCards:3727 · destroyOther:3765

### execEffect
draw:3913 · addManaFromDeck:3946 · addShieldFromDeck:3948 · choose:3956 · nextSummonDiscount:3961 · sealSelf:3972 · sealToDeckBottom:3975 · useTopIfNamed:3982 · enterOnCards:3997 · grSideways:4012 · grTopToMana:4019 · drawPerManaCivThenBottom:4026 · drawExtra:4034 · peekTopPlay:4037 · manaThenReveal:4049 · gStrikeUsed:4066 · kingCombine:4069 · gachinkoPlay:4081 · twinSpellsThenEnter:4103 · swapElementMana:4125 · markUsed:4152 · deckTopTo:4157 · revealUntilSameCost:4230 · discardRandom:4252 · discardSwap:4291 · faceDownShieldCards:4317 · topTwoAsShield:4327 · fightEach:4342 · payTopCard:4353 · paidSummon:4384 · searchEvolveOntoSource:4439 · revealTopMulticolor:4459 · kingSpellDone:4466 · destroyDuplicates:4470 · seal:4488 · repeatSummonTriggers:4492 · parityLock:4499 · stackTwo:4509 · linkGods:4531 · lockSpellCost:4555 · gachinkoRepeat:4565 · revealDistinctTypes:4597 · markUsed:4618 · lockSpellCiv:4621 · graveAuraByDestroyedCost:4638 · grTopToBottom:4655 · untapFormerUnder:4667 · underRandomToGrave:4671 · discardUnder:4685 · optional:4746 · opponentMay:4756 · sBack:4760 · ifChosen:4771 · repeat:4776 · chooseDest:4805 · revealTopAll:4825 · revealUntil:4852 · revealPairByDiscard:4915 · returnThisSpell:4925 · soulRelease:4928 · winIfLastUnder:4946 · extraTurnPerTop:4954 · moveUnderMany:4961 · revealTopLure:4997 · markCreature:5025 · swapShieldDeckTop:5029 · splitPiles:5056 · raceTopThree:5080 · tuckUnder:5110 · flipAll:5127 · flipChosenPsychic:5138 · lockCostOfChosen:5153 · hyperPerChosenCost:5164 · equipChosenWeapon:5169 · attachGear:5194 · buzzRenda:5224 · upToTimes:5264 · magibomber:5274 · attachSelfToAttacker:5308 · lookAttachAura:5313 · grPerOtherAura:5349 · moveAura:5358 · grPerExcess:5364 · recastSelf:5369 · kirikoSpells:5382 · jojoMax:5422 · magiFight:5430 · auraFromGrave:5436 · blockedFoeDown:5442 · revealUntilDestroySmaller:5447 · tapManaQuake:5458 · revealFoePickBury:5482 · budgetPutFromManaGrave:5497 · revealAllRacePutOne:5521 · holdInHyperspatial:5546 · returnHeld:5551 · equipFromHyper:5559 · chooseRace:5585 · revealSpellsUnderSelf:5603 · castSpellUnderSelf:5615 · sabakiZ:5633 · tamaseedsBecomeCreatures:5639 · zeronLink:5642 · zeronBirth:5651 · zeroFoePower:5665 · civBury:5668 · buryOrdered:5693 · voidChoice:5708 · voidPut:5744 · crossSelf:5757 · mustAttackDestroy:5759 · underShield:5766 · crossToEvent:5784 · recross:5788 · yobinionFor:5803 · evolveOntoSelf:5814 · launcherE:5841 · lockAllBut:5866 · manual:5884 · extraTurn:5896 · foeTopCost:5903 · addRaceTurn:5912 · ifTopAll:5923 · flipAnyOwn:5929 · chosenOnTop:5940 · skipRestOfTurn:5945 · ownerTopOrBottom:5954 · chooseName:5967 · useOnce:5987 · zoneGate:5992 · dSwitchFlip:5994 · janken:6000 · evolvePerOwn:6023 · drawByIllustrator:6040 · putPerOwnCost:6054 · winGame:6063 · breakShields:6067 · selfAction:6070 · turnStatic:6134 · playFree:6162 · cancelAttack:6179 · flipSelf:6186 · destroyTopCard:6210 · skipBattle:6228 · swapHandMana:6231 · redrawHand:6243 · splitFate:6253 · castSelfTwin:6284 · castOwnTwin:6289 · atNextTurnStart:6308 · atTurnEnd:6309 · useAbilityOf:6313 · godLink:6358 · godUnlink:6373 · swapGraveMana:6391 · shieldForce:6400 · dynamo:6416 · shieldPlus:6427 · handPlay:6469 · revealTopUse:6505 · ninjaChange:6595 · payMana:6615 · nextUseDiscount:6627 · reorderGr:6630 · peekTopVivid:6643 · auraFromMana:6661 · gatherAuras:6675 · moveAuraToOtherGr:6676 · destroyHostAfterBlock:6696 · revealDistinctRaces:6705 · chooseUntap:6725 · countOlUse:6738 · grSummon:6746 · afterAttack:6757 · unlockHyper:6765 · drawWhenDestroyed:6770 · protectBelowChosen:6774 · ownerChoose:6781 · deckSpellDuel:6793 · stealSpells:6822 · noUntapWhileSource:6844 · pickEachCivFromGrave:6849 · revealMatching:6869 · doubleNextEnterTrigger:6892 · borrowAbilities:6895 · bottomThenEvolveSelf:6903 · skipNextUntap:6913 · shuffleElement:6920 · chooseNumber:6933 · numberFromChosen:6943 · lookAtHand:6948 · tapOrUntap:6953 · millFoeUntilCreature:6971 · civPick:6993 · echoFoeHand:7028 · popcorn:7058 · duelistLink:7083 · foeManaZero:7111 · breakAllButChosen:7114 · markLeaveIfAttacked:7120 · bottomAndRevive:7123 · revealPerHit:7140 · holdTappedBySource:7147 · unblockedDynamoBreak:7150 · revealSpellToCast:7154 · foePicksMyHand:7171 · deckSameNameForChosen:7183 · colorlessExtraBreak:7188 · revealPick:7195 · handUnderCreature:7225 · formerAurasToHand:7239 · grPickSummon:7242 · formerUnderToHand:7261 · foeBuryFaceUp:7264 · putDragheartCreature:7283 · announce:7299 · loseGame:7302 · putSelfFromHand:7305 · fight:7308 · fightPair:7317 · gachinko:7354 · flipShieldFace:7382 · swapBlocker:7388 · gearAndHost:7396 · forceBlock:7407 · conditional:7416 · chooseOne:7421 · lookAtTop:7455 · pickAttackTarget:7458 · redirectAttack:7474 · putSelfOnto:7489 · becomeChosen:7502 · lockAttackUpToChosenCost:7511 · enterFromGrave:7518 · castManaTwins:7521 · mekuraidDone:7557 · powerMod:7563 · grantKeyword:7586 · move:7612 · foeTappedToPile:7618 · millUntil:7624 · ownerSacrifice:7634 · bounce:7639 · toHand:7640 · shieldToHand:7641 · graveyardToHand:7642 · toMana:7643 · toGraveyard:7644 · toShield:7645 · toDeckBottom:7646 · toDeckTop:7647 · putIntoBattle:7648 · destroy:7650 · ignoreStayThisTurn:7660 · tap:7663 · untap:7669 · turnFaceDown:7676 · putSelfIntoBattle:7681 · warpSummon:7688 · shuffleDeck:7700 · graveToDeckBottom:7707 · keepOneEachToDeck:7730 · graveyardToDeck:7781 · refreshHandShields:7812 · selfUnder:7843 · underOrShieldPile:7856 · revealTopUseOr:7904 · peekTopUse:7921 · revealTopCard:7956 · playRevealed:8013 · soulRaid:8037 · removeOwnSeals:8039 · equipEvolveLink:8041 · awakenLink:8044 · shieldGamble:8047 · playFromHandFree:8067

### execMove
abyss:8240 · battle:8249 · under:8269 · deckTop:8272 · deckBottom:8284 · shieldTop:8286

### emit
CARD_DRAWN:9243 · CREATURE_SUMMONED:9249 · CREATURE_DESTROYED:9343 · CARD_MOVED:9392 · CREATURE_LEFT:9431 · ATTACK_DECLARED:9443 · CREATURE_TAPPED:9474 · SHIELD_LEFT:9489 · UNDER_LEFT:9504 · CARD_TARGETED:9511 · BLOCKED:9518 · BATTLE_WON:9532 · TURN_STARTED:9548 · TURN_ENDED:9551 · BROKE_SHIELDS:9554 · SHIELD_BROKEN:9562 · SHIELD_ADDED:9567 · CARD_DISCARDED:9574 · CARD_PLAYED:9601 · SPELL_CAST:9611

