---
tags: [codemap, generated]
generated: 2026-12-25
---
# src/core/engine/engine.ts（10963行）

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
- L323 fn `bindCondition`
- L330 fn `bindEvent`
- L366 fn `bindChosen`
- L375 **export** class `Ctx`
- L10958 **export** fn `cancelableSource`

## メソッド

- L388 `handle`
- L516 `manualMoveByRule`
- L556 `manual`
- L564 `nextPhase`
- L571 `enterPhase`
- L577 `runPhase`
- L726 `turnSwitch`
- L786 `chargeMana`
- L799 `auraAttached`
- L809 `playCard`
- L924 `picksOwnShields`
- L930 `playAlt`
- L950 `payAlt`
- L1040 `battleBonus`
- L1059 `attack`
- L1097 `respond`
- L1120 `run`
- L1156 `insertFront`
- L1160 `flushTriggers`
- L1181 `faceDownUntapped`
- L1185 `offerHandTriggers`
- L1242 `pickManaToUntap`
- L1258 `gateCandidates`
- L1265 `gateReady`
- L1275 `fireZoneGates`
- L1291 `execZoneGate`
- L1334 `addTrigger`
- L1339 `execPickTrigger`
- L1365 `takeResponse`
- L1372 `holdDiscard`
- L1385 `noteUse`
- L1390 `effectTasks`
- L1395 `exec`
- L3163 `hasShieldTrigger`
- L3169 `execShieldTrigger`
- L3229 `spellTriggerGranted`
- L3236 `chosenCount`
- L3243 `conditionalTrigger`
- L3252 `execAttackSwap`
- L3336 `carryAttackCount`
- L3345 `stackFromBattle`
- L3376 `execCommandUnseal`
- L3433 `finalField`
- L3439 `sealsLocked`
- L3448 `sealCard`
- L3467 `afterSealRemoved`
- L3495 `crossGear`
- L3502 `godLinkHeads`
- L3521 `linkGod`
- L3532 `checkForcedAttack`
- L3538 `gearFromUnder`
- L3555 `godHead`
- L3559 `execLeave`
- L4085 `payCandidates`
- L4147 `discardingPlayer`
- L4153 `execEffect`
- L8625 `useFree`
- L8672 `playFree`
- L8708 `becomeTopCreature`
- L8727 `execMove`
- L8869 `popTop`
- L8892 `faceUpShields`
- L8898 `removeFromShield`
- L8916 `placeOnShield`
- L8939 `putUnder`
- L8967 `deckLookReplaced`
- L8974 `underPlaced`
- L8980 `fireHyperspatialTriggers`
- L8995 `setTapped`
- L9004 `moveTo`
- L9014 `putEvolutionFree`
- L9061 `evolveTask`
- L9065 `putIntoBattle`
- L9087 `lookAtTop`
- L9256 `awakenLink`
- L9300 `equipEvolveLink`
- L9336 `splitGodLink`
- L9348 `unlink`
- L9370 `removeOwnSeals`
- L9405 `soulRaid`
- L9438 `stacked`
- L9446 `withTargets`
- L9644 `abilityTasks`
- L9660 `fireElementEntered`
- L9670 `doublesLeave`
- L9677 `turnTriggers`
- L9687 `superTriggerLocked`
- L9691 `triggerFrom`
- L9762 `addSimultaneousSubject`
- L9774 `untapCreature`
- L9790 `graveWatchers`
- L9794 `awake`
- L9799 `triggerOthers`
- L9807 `whoMatches`
- L9812 `emit`
- L10202 `random`
- L10208 `shuffle`
- L10223 `shuffled`
- L10233 `topOfDeck`
- L10238 `draw`
- L10300 `deckToGrave`
- L10310 `shieldStays`
- L10314 `gachinkoWonBy`
- L10321 `tapPay`
- L10329 `moveCard`
- L10653 `deckLockedBy`
- L10658 `checkStateBased`
- L10723 `gameOver`
- L10749 `sendUnderToDeckBottom`
- L10764 `avertLossFromHand`
- L10787 `avertLossDestroySelf`
- L10842 `avertLossDestroyOwn`
- L10888 `avertLossUnder`
- L10904 `avertLoss`
- L10944 `name`
- L10952 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:392 · CROSS:394 · HYPERIZE:407 · CANCEL_EFFECT:416 · CONCEDE:426 · MANUAL_MOVE:429 · MANUAL_TAP:440 · MANUAL_DRAW:445 · MANUAL_SHUFFLE:450 · MANUAL_POWER:455 · MANUAL_LOG:460 · NEXT_PHASE:470 · END_TURN:473 · CHARGE_MANA:476 · PLAY_CARD:478 · ATTACK:481 · TAP_ABILITY:483

### runPhase
start:584 · draw:671 · end:681

### exec
phase:1398 · elseMana:1402 · costPick:1412 · turnSwitch:1434 · effect:1438 · denyTriggers:1475 · confirmOptional:1495 · castSpell:1515 · spellToGrave:1633 · enterBattle:1839 · leave:2234 · commandUnseal:2242 · attackSwap:2245 · attackSwapOrder:2248 · pickTrigger:2261 · stepTrigger:2264 · abilityEnd:2289 · kirifudash:2292 · attackEnd:2308 · linkRelease:2351 · hyperize:2369 · blockStep:2390 · attackResolve:2421 · directAttack:2450 · battle:2456 · battleWon:2702 · beforeBreak:2706 · breakShields:2718 · shieldTrigger:3140 · orderShieldTriggers:3143

### execLeave
stay:3703 · foeTopParity:3706 · discardSelf:3724 · effects:3727 · flipSource:3730 · foeBreaksShield:3736 · releaseCellToHyper:3740 · tapSource:3753 · tapSelf:3756 · underSource:3759 · millCheck:3762 · shedUnder:3774 · underToDeckBottom:3789 · gearBack:3799 · awakenSelf:3809 · unflip:3812 · shedTop:3826 · seal:3840 · escape:3849 · selfToMana:3859 · destroySelf:3862 · shieldToGrave:3865 · forbiddenCores:3880 · detachGear:3890 · faceUpShieldDown:3895 · faceUpShieldToGrave:3906 · avertCost:3924 · payCards:3957 · destroyOther:3997

### execEffect
draw:4163 · addManaFromDeck:4196 · addShieldFromDeck:4198 · choose:4206 · nextSummonDiscount:4211 · sealSelf:4222 · sealToDeckBottom:4225 · useTopIfNamed:4232 · eachChosen:4247 · openPack:4254 · swapShieldsDeck:4285 · castleToHand:4302 · enterOnCards:4317 · grSideways:4332 · grTopToMana:4339 · drawPerManaCivThenBottom:4346 · drawExtra:4354 · peekTopPlay:4357 · manaThenReveal:4369 · gStrikeUsed:4386 · kingCombine:4389 · gachinkoPlay:4405 · twinSpellsThenEnter:4427 · swapElementMana:4449 · markUsed:4476 · deckTopTo:4481 · revealUntilSameCost:4555 · discardRandom:4577 · discardSwap:4621 · faceDownShieldCards:4647 · topTwoAsShield:4657 · fightEach:4672 · offerTrigger:4683 · payTopCard:4686 · paidSummon:4718 · searchEvolveOntoSource:4773 · revealTopMulticolor:4793 · kingSpellDone:4800 · destroyDuplicates:4804 · seal:4822 · repeatSummonTriggers:4826 · parityLock:4833 · stackTwo:4843 · linkGods:4865 · lockSpellCost:4889 · gachinkoRepeat:4899 · revealDistinctTypes:4933 · markUsed:4954 · lockSpellCiv:4957 · graveAuraByDestroyedCost:4974 · grTopToBottom:4991 · untapFormerUnder:5003 · underRandomToGrave:5007 · discardUnder:5021 · optional:5087 · opponentMay:5097 · sBack:5101 · ifChosen:5112 · repeat:5117 · chooseDest:5159 · revealTopAll:5179 · revealUntil:5206 · revealPairByDiscard:5274 · returnThisSpell:5284 · soulRelease:5290 · winIfLastUnder:5308 · extraTurnPerTop:5316 · moveUnderMany:5323 · revealTopLure:5359 · markCreature:5387 · swapShieldDeckTop:5391 · splitPiles:5418 · raceTopThree:5442 · tuckUnder:5472 · flipAll:5489 · flipChosenPsychic:5500 · lockCostOfChosen:5515 · hyperPerChosenCost:5526 · equipChosenWeapon:5531 · attachGear:5556 · buzzRenda:5586 · upToTimes:5626 · magibomber:5636 · attachSelfToAttacker:5670 · lookAttachAura:5675 · grPerOtherAura:5711 · moveAura:5720 · grPerExcess:5727 · recastSelf:5732 · kirikoSpells:5745 · jojoMax:5785 · magiFight:5793 · auraFromGrave:5799 · blockedFoeDown:5805 · revealUntilDestroySmaller:5810 · tapManaQuake:5821 · revealFoePickBury:5845 · budgetPutFromManaGrave:5860 · revealAllRacePutOne:5884 · holdInHyperspatial:5909 · returnHeld:5914 · equipFromHyper:5922 · chooseRace:5948 · revealSpellsUnderSelf:5970 · castSpellUnderSelf:5982 · sabakiZ:6000 · tamaseedsBecomeCreatures:6006 · zeronLink:6009 · zeronBirth:6018 · zeroFoePower:6032 · civBury:6035 · buryOrdered:6060 · voidChoice:6075 · voidPut:6111 · crossSelf:6124 · mustAttackDestroy:6126 · underShield:6133 · crossToEvent:6151 · recross:6155 · yobinionFor:6170 · evolveOntoSelf:6181 · launcherE:6208 · returnBattlers:6239 · stripAllUnder:6245 · shuffleShields:6255 · returnUnderOfChosen:6267 · deckUnderChosen:6277 · thrillingThree:6290 · lockAllBut:6298 · manual:6316 · extraTurn:6328 · foeTopCost:6335 · addCivTurn:6344 · addRaceTurn:6348 · ifTopAll:6359 · flipAnyOwn:6366 · chosenOnTop:6377 · skipRestOfTurn:6382 · ownerTopOrBottom:6391 · chooseName:6404 · useOnce:6424 · zoneGate:6429 · dSwitchFlip:6431 · janken:6437 · evolvePerOwn:6476 · drawByIllustrator:6493 · putPerOwnCost:6507 · winGame:6516 · breakShields:6520 · selfAction:6523 · turnStatic:6587 · unlinkGod:6616 · playFree:6635 · cancelAttack:6654 · flipSelf:6664 · destroyTopCard:6688 · skipBattle:6706 · swapHandMana:6709 · redrawHand:6721 · splitFate:6731 · castSelfTwin:6762 · castOwnTwin:6767 · atNextTurnStart:6786 · atTurnEnd:6787 · useAbilityOf:6791 · godLink:6836 · godUnlink:6851 · swapGraveMana:6862 · shieldForce:6871 · dynamo:6887 · shieldPlus:6898 · handPlay:6940 · revealTopUse:6976 · ninjaChange:7066 · payMana:7086 · nextUseDiscount:7098 · reorderGr:7101 · peekTopVivid:7114 · auraFromMana:7132 · gatherAuras:7146 · moveAuraToOtherGr:7147 · destroyHostAfterBlock:7167 · revealDistinctRaces:7176 · chooseUntap:7196 · countOlUse:7209 · grSummon:7217 · afterAttack:7228 · unlockHyper:7236 · drawWhenDestroyed:7241 · protectBelowChosen:7245 · ownerChoose:7252 · deckSpellDuel:7264 · stealSpells:7293 · noUntapWhileSource:7315 · pickEachCivFromGrave:7320 · revealMatching:7340 · doubleNextEnterTrigger:7365 · borrowAbilities:7368 · bottomThenEvolveSelf:7376 · skipNextUntap:7386 · shuffleElement:7393 · chooseNumber:7406 · numberFromChosen:7416 · lookAtHand:7421 · tapOrUntap:7426 · millFoeUntilCreature:7444 · civPick:7466 · echoFoeHand:7501 · popcorn:7531 · duelistLink:7556 · foeManaZero:7584 · breakAllButChosen:7587 · markLeaveIfAttacked:7593 · openToAttack:7596 · lockPair:7599 · bottomAndRevive:7606 · revealPerHit:7623 · holdTappedBySource:7630 · unblockedDynamoBreak:7633 · revealSpellToCast:7637 · foePicksMyHand:7654 · deckSameNameForChosen:7666 · colorlessExtraBreak:7671 · revealPick:7678 · handUnderCreature:7708 · formerAurasToHand:7722 · grPickSummon:7725 · formerUnderToHand:7744 · foeBuryFaceUp:7748 · putDragheartCreature:7767 · announce:7783 · loseGame:7786 · putSelfFromHand:7789 · fight:7792 · fightPair:7801 · gachinko:7838 · flipShieldFace:7867 · destroyAttackTarget:7873 · uncrossAll:7878 · millDestroyCheaper:7882 · crossFormerGears:7891 · askDiscardShield:7898 · swapBlocker:7907 · gearAndHost:7915 · forceBlock:7925 · conditional:7934 · chooseOne:7939 · lookAtTop:7973 · pickAttackTarget:7976 · redirectAttack:7992 · putSelfOnto:8007 · becomeChosen:8020 · lockAttackUpToChosenCost:8029 · enterFromGrave:8036 · castManaTwins:8039 · mekuraidDone:8075 · powerMod:8081 · grantKeyword:8104 · move:8130 · foeTappedToPile:8136 · millUntil:8142 · ownerSacrifice:8152 · bounce:8157 · toHand:8158 · shieldToHand:8159 · graveyardToHand:8160 · toMana:8161 · toGraveyard:8162 · toShield:8163 · toDeckBottom:8164 · toDeckTop:8165 · putIntoBattle:8166 · destroy:8168 · ignoreStayThisTurn:8179 · tap:8182 · untap:8189 · turnFaceDown:8196 · putSelfIntoBattle:8201 · warpSummon:8208 · shuffleDeck:8220 · graveToDeckBottom:8227 · keepOneEachToDeck:8250 · graveyardToDeck:8301 · refreshHandShields:8332 · selfUnder:8363 · underOrShieldPile:8376 · revealTopUseOr:8424 · peekTopUse:8441 · powerPerTop:8476 · revealTopCard:8483 · playRevealed:8545 · soulRaid:8569 · removeOwnSeals:8571 · equipEvolveLink:8573 · awakenLink:8576 · shieldGamble:8579 · playFromHandFree:8599

### execMove
abyss:8772 · battle:8781 · under:8801 · deckTop:8804 · deckBottom:8816 · shieldTop:8818

### emit
CARD_DRAWN:9818 · CREATURE_SUMMONED:9824 · CREATURE_DESTROYED:9918 · CARD_MOVED:9969 · CREATURE_LEFT:10009 · ATTACK_DECLARED:10021 · CREATURE_TAPPED:10052 · SHIELD_LEFT:10067 · UNDER_LEFT:10082 · CARD_TARGETED:10089 · BLOCKED:10096 · BATTLE_WON:10105 · TURN_STARTED:10122 · TURN_ENDED:10125 · BROKE_SHIELDS:10128 · SHIELD_BROKEN:10136 · SHIELD_ADDED:10141 · CARD_DISCARDED:10148 · CARD_PLAYED:10175 · SPELL_CAST:10185

