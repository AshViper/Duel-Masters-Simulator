---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/engine.ts（10333行）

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
- L10328 **export** fn `cancelableSource`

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
- L2941 `hasShieldTrigger`
- L2947 `execShieldTrigger`
- L3007 `spellTriggerGranted`
- L3014 `chosenCount`
- L3021 `conditionalTrigger`
- L3030 `execAttackSwap`
- L3114 `carryAttackCount`
- L3123 `stackFromBattle`
- L3154 `execCommandUnseal`
- L3211 `finalField`
- L3217 `sealsLocked`
- L3226 `sealCard`
- L3245 `afterSealRemoved`
- L3273 `crossGear`
- L3280 `godLinkHeads`
- L3297 `linkGod`
- L3308 `checkForcedAttack`
- L3314 `gearFromUnder`
- L3331 `godHead`
- L3335 `execLeave`
- L3846 `payCandidates`
- L3902 `execEffect`
- L8085 `useFree`
- L8132 `playFree`
- L8168 `becomeTopCreature`
- L8187 `execMove`
- L8329 `popTop`
- L8352 `faceUpShields`
- L8358 `removeFromShield`
- L8376 `placeOnShield`
- L8399 `putUnder`
- L8427 `deckLookReplaced`
- L8434 `underPlaced`
- L8440 `fireHyperspatialTriggers`
- L8455 `setTapped`
- L8464 `moveTo`
- L8474 `putEvolutionFree`
- L8521 `evolveTask`
- L8525 `putIntoBattle`
- L8547 `lookAtTop`
- L8705 `awakenLink`
- L8749 `equipEvolveLink`
- L8784 `unlink`
- L8806 `removeOwnSeals`
- L8841 `soulRaid`
- L8874 `stacked`
- L8882 `withTargets`
- L9062 `abilityTasks`
- L9078 `fireElementEntered`
- L9088 `doublesLeave`
- L9095 `turnTriggers`
- L9105 `superTriggerLocked`
- L9109 `triggerFrom`
- L9179 `addSimultaneousSubject`
- L9191 `untapCreature`
- L9207 `graveWatchers`
- L9211 `awake`
- L9216 `triggerOthers`
- L9224 `whoMatches`
- L9229 `emit`
- L9620 `random`
- L9626 `shuffle`
- L9641 `topOfDeck`
- L9646 `draw`
- L9708 `deckToGrave`
- L9718 `shieldStays`
- L9722 `moveCard`
- L10028 `deckLockedBy`
- L10033 `checkStateBased`
- L10098 `gameOver`
- L10124 `sendUnderToDeckBottom`
- L10139 `avertLossFromHand`
- L10162 `avertLossDestroySelf`
- L10208 `avertLossDestroyOwn`
- L10254 `avertLossUnder`
- L10270 `avertLoss`
- L10314 `name`
- L10322 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:385 · CROSS:387 · HYPERIZE:400 · CANCEL_EFFECT:409 · CONCEDE:419 · MANUAL_MOVE:422 · MANUAL_TAP:433 · MANUAL_DRAW:438 · MANUAL_SHUFFLE:443 · MANUAL_POWER:448 · MANUAL_LOG:453 · NEXT_PHASE:463 · END_TURN:466 · CHARGE_MANA:469 · PLAY_CARD:471 · ATTACK:474 · TAP_ABILITY:476

### runPhase
start:574 · draw:661 · end:671

### exec
phase:1385 · elseMana:1389 · costPick:1399 · turnSwitch:1421 · effect:1425 · denyTriggers:1454 · confirmOptional:1474 · castSpell:1494 · spellToGrave:1597 · enterBattle:1784 · leave:2146 · commandUnseal:2149 · attackSwap:2152 · attackSwapOrder:2155 · pickTrigger:2168 · stepTrigger:2171 · abilityEnd:2196 · kirifudash:2199 · attackEnd:2215 · linkRelease:2258 · hyperize:2276 · blockStep:2297 · attackResolve:2328 · directAttack:2357 · battle:2363 · battleWon:2563 · beforeBreak:2567 · breakShields:2575 · shieldTrigger:2918 · orderShieldTriggers:2921

### execLeave
stay:3478 · foeTopParity:3481 · effects:3499 · flipSource:3502 · foeBreaksShield:3508 · releaseCellToHyper:3512 · tapSource:3525 · tapSelf:3528 · millCheck:3531 · shedUnder:3543 · underToDeckBottom:3558 · gearBack:3568 · awakenSelf:3578 · unflip:3581 · shedTop:3595 · seal:3609 · escape:3618 · selfToMana:3628 · destroySelf:3631 · shieldToGrave:3634 · forbiddenCores:3649 · detachGear:3659 · faceUpShieldDown:3664 · faceUpShieldToGrave:3675 · avertCost:3693 · payCards:3726 · destroyOther:3764

### execEffect
draw:3912 · addManaFromDeck:3945 · addShieldFromDeck:3947 · choose:3955 · nextSummonDiscount:3960 · sealSelf:3971 · sealToDeckBottom:3974 · useTopIfNamed:3981 · enterOnCards:3996 · grSideways:4011 · grTopToMana:4018 · drawPerManaCivThenBottom:4025 · drawExtra:4033 · peekTopPlay:4036 · manaThenReveal:4048 · gStrikeUsed:4065 · kingCombine:4068 · gachinkoPlay:4080 · twinSpellsThenEnter:4102 · swapElementMana:4124 · markUsed:4151 · deckTopTo:4156 · revealUntilSameCost:4229 · discardRandom:4251 · discardSwap:4290 · faceDownShieldCards:4316 · topTwoAsShield:4326 · fightEach:4341 · payTopCard:4352 · paidSummon:4383 · searchEvolveOntoSource:4438 · revealTopMulticolor:4458 · kingSpellDone:4465 · destroyDuplicates:4469 · seal:4487 · repeatSummonTriggers:4491 · parityLock:4498 · stackTwo:4508 · linkGods:4530 · lockSpellCost:4554 · gachinkoRepeat:4564 · revealDistinctTypes:4596 · markUsed:4617 · lockSpellCiv:4620 · graveAuraByDestroyedCost:4637 · grTopToBottom:4654 · untapFormerUnder:4666 · underRandomToGrave:4670 · discardUnder:4684 · optional:4745 · opponentMay:4755 · sBack:4759 · ifChosen:4770 · repeat:4775 · chooseDest:4804 · revealTopAll:4824 · revealUntil:4851 · revealPairByDiscard:4914 · returnThisSpell:4924 · soulRelease:4927 · winIfLastUnder:4945 · extraTurnPerTop:4953 · moveUnderMany:4960 · revealTopLure:4996 · markCreature:5024 · swapShieldDeckTop:5028 · splitPiles:5055 · raceTopThree:5079 · tuckUnder:5109 · flipAll:5126 · flipChosenPsychic:5137 · lockCostOfChosen:5152 · hyperPerChosenCost:5163 · equipChosenWeapon:5168 · attachGear:5193 · buzzRenda:5223 · upToTimes:5263 · magibomber:5273 · attachSelfToAttacker:5307 · lookAttachAura:5312 · grPerOtherAura:5348 · moveAura:5357 · grPerExcess:5363 · recastSelf:5368 · kirikoSpells:5381 · jojoMax:5421 · magiFight:5429 · auraFromGrave:5435 · blockedFoeDown:5441 · revealUntilDestroySmaller:5446 · tapManaQuake:5457 · revealFoePickBury:5481 · budgetPutFromManaGrave:5496 · revealAllRacePutOne:5520 · holdInHyperspatial:5545 · returnHeld:5550 · equipFromHyper:5558 · chooseRace:5584 · revealSpellsUnderSelf:5602 · castSpellUnderSelf:5614 · sabakiZ:5632 · tamaseedsBecomeCreatures:5638 · zeronLink:5641 · zeronBirth:5650 · zeroFoePower:5664 · civBury:5667 · buryOrdered:5692 · voidChoice:5707 · voidPut:5743 · crossSelf:5756 · mustAttackDestroy:5758 · underShield:5765 · crossToEvent:5783 · recross:5787 · yobinionFor:5802 · evolveOntoSelf:5813 · launcherE:5840 · lockAllBut:5865 · manual:5883 · extraTurn:5895 · foeTopCost:5902 · addRaceTurn:5911 · flipAnyOwn:5922 · chosenOnTop:5933 · skipRestOfTurn:5938 · ownerTopOrBottom:5947 · chooseName:5960 · useOnce:5980 · zoneGate:5985 · dSwitchFlip:5987 · janken:5993 · evolvePerOwn:6016 · drawByIllustrator:6033 · putPerOwnCost:6047 · winGame:6056 · breakShields:6060 · selfAction:6063 · turnStatic:6127 · playFree:6155 · cancelAttack:6172 · flipSelf:6179 · destroyTopCard:6203 · skipBattle:6221 · swapHandMana:6224 · redrawHand:6236 · splitFate:6246 · castSelfTwin:6277 · castOwnTwin:6282 · atNextTurnStart:6301 · atTurnEnd:6302 · useAbilityOf:6306 · godLink:6351 · godUnlink:6366 · swapGraveMana:6384 · shieldForce:6393 · dynamo:6409 · shieldPlus:6420 · handPlay:6462 · revealTopUse:6498 · ninjaChange:6588 · payMana:6608 · nextUseDiscount:6620 · reorderGr:6623 · peekTopVivid:6636 · auraFromMana:6654 · gatherAuras:6668 · moveAuraToOtherGr:6669 · destroyHostAfterBlock:6689 · revealDistinctRaces:6698 · chooseUntap:6718 · countOlUse:6731 · grSummon:6739 · afterAttack:6750 · unlockHyper:6758 · drawWhenDestroyed:6763 · protectBelowChosen:6767 · ownerChoose:6774 · deckSpellDuel:6786 · stealSpells:6815 · noUntapWhileSource:6837 · pickEachCivFromGrave:6842 · revealMatching:6862 · doubleNextEnterTrigger:6885 · borrowAbilities:6888 · bottomThenEvolveSelf:6896 · skipNextUntap:6906 · shuffleElement:6913 · chooseNumber:6926 · numberFromChosen:6936 · lookAtHand:6941 · tapOrUntap:6946 · millFoeUntilCreature:6964 · civPick:6986 · echoFoeHand:7021 · popcorn:7051 · duelistLink:7076 · foeManaZero:7104 · breakAllButChosen:7107 · markLeaveIfAttacked:7113 · bottomAndRevive:7116 · revealPerHit:7133 · holdTappedBySource:7140 · unblockedDynamoBreak:7143 · revealSpellToCast:7147 · foePicksMyHand:7164 · deckSameNameForChosen:7176 · colorlessExtraBreak:7181 · revealPick:7188 · handUnderCreature:7217 · formerAurasToHand:7231 · grPickSummon:7234 · formerUnderToHand:7253 · foeBuryFaceUp:7256 · putDragheartCreature:7275 · announce:7291 · loseGame:7294 · putSelfFromHand:7297 · fight:7300 · fightPair:7309 · gachinko:7346 · flipShieldFace:7374 · swapBlocker:7380 · gearAndHost:7388 · forceBlock:7399 · conditional:7408 · chooseOne:7413 · lookAtTop:7447 · pickAttackTarget:7450 · redirectAttack:7466 · putSelfOnto:7481 · becomeChosen:7494 · lockAttackUpToChosenCost:7503 · enterFromGrave:7510 · castManaTwins:7513 · mekuraidDone:7549 · powerMod:7555 · grantKeyword:7578 · move:7604 · foeTappedToPile:7610 · millUntil:7616 · ownerSacrifice:7626 · bounce:7631 · toHand:7632 · shieldToHand:7633 · graveyardToHand:7634 · toMana:7635 · toGraveyard:7636 · toShield:7637 · toDeckBottom:7638 · toDeckTop:7639 · putIntoBattle:7640 · destroy:7642 · ignoreStayThisTurn:7652 · tap:7655 · untap:7661 · turnFaceDown:7668 · putSelfIntoBattle:7673 · warpSummon:7680 · shuffleDeck:7692 · graveToDeckBottom:7699 · keepOneEachToDeck:7722 · graveyardToDeck:7773 · refreshHandShields:7804 · selfUnder:7835 · underOrShieldPile:7848 · revealTopUseOr:7896 · peekTopUse:7913 · revealTopCard:7948 · playRevealed:8005 · soulRaid:8029 · removeOwnSeals:8031 · equipEvolveLink:8033 · awakenLink:8036 · shieldGamble:8039 · playFromHandFree:8059

### execMove
abyss:8232 · battle:8241 · under:8261 · deckTop:8264 · deckBottom:8276 · shieldTop:8278

### emit
CARD_DRAWN:9235 · CREATURE_SUMMONED:9241 · CREATURE_DESTROYED:9335 · CARD_MOVED:9384 · CREATURE_LEFT:9423 · ATTACK_DECLARED:9435 · CREATURE_TAPPED:9466 · SHIELD_LEFT:9481 · UNDER_LEFT:9496 · CARD_TARGETED:9503 · BLOCKED:9510 · BATTLE_WON:9524 · TURN_STARTED:9540 · TURN_ENDED:9543 · BROKE_SHIELDS:9546 · SHIELD_BROKEN:9554 · SHIELD_ADDED:9559 · CARD_DISCARDED:9566 · CARD_PLAYED:9593 · SPELL_CAST:9603

