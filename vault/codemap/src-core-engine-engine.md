---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/engine.ts（9511行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲームエンジン本体。applyAction(state, action) で新しい状態を返す純粋な入口を持ち、

## トップレベル

- L117 **export** interface `ApplyResult`
- L122 **export** fn `applyAction`
- L126 fn `applyOne`
- L141 **export** class `IllegalAction`
- L143 interface `Response`
- L210 **export** fn `describeTrigger`
- L220 **export** interface `PendingEffectItem`
- L232 **export** fn `pendingEffectList`
- L258 fn `civAssignable`
- L275 fn `bindSubjectFilters`
- L307 fn `bindCondition`
- L314 fn `bindEvent`
- L344 **export** class `Ctx`
- L9506 **export** fn `cancelableSource`

## メソッド

- L357 `handle`
- L472 `manualMoveByRule`
- L512 `manual`
- L520 `nextPhase`
- L527 `enterPhase`
- L533 `runPhase`
- L679 `turnSwitch`
- L736 `chargeMana`
- L749 `auraAttached`
- L759 `playCard`
- L872 `picksOwnShields`
- L878 `playAlt`
- L898 `payAlt`
- L986 `battleBonus`
- L1003 `attack`
- L1034 `respond`
- L1057 `run`
- L1093 `insertFront`
- L1097 `flushTriggers`
- L1118 `faceDownUntapped`
- L1122 `offerHandTriggers`
- L1173 `pickManaToUntap`
- L1189 `gateCandidates`
- L1196 `gateReady`
- L1206 `fireZoneGates`
- L1222 `execZoneGate`
- L1265 `addTrigger`
- L1270 `execPickTrigger`
- L1296 `takeResponse`
- L1303 `holdDiscard`
- L1316 `noteUse`
- L1321 `effectTasks`
- L1326 `exec`
- L2732 `hasShieldTrigger`
- L2738 `execShieldTrigger`
- L2796 `spellTriggerGranted`
- L2803 `chosenCount`
- L2810 `conditionalTrigger`
- L2819 `execAttackSwap`
- L2903 `carryAttackCount`
- L2912 `stackFromBattle`
- L2943 `execCommandUnseal`
- L3000 `finalField`
- L3006 `sealsLocked`
- L3014 `sealCard`
- L3033 `afterSealRemoved`
- L3061 `crossGear`
- L3068 `godLinkHeads`
- L3085 `linkGod`
- L3096 `checkForcedAttack`
- L3102 `gearFromUnder`
- L3119 `godHead`
- L3123 `execLeave`
- L3583 `payCandidates`
- L3638 `execEffect`
- L7399 `useFree`
- L7446 `playFree`
- L7483 `execMove`
- L7622 `popTop`
- L7645 `faceUpShields`
- L7651 `removeFromShield`
- L7669 `placeOnShield`
- L7692 `putUnder`
- L7718 `deckLookReplaced`
- L7725 `underPlaced`
- L7731 `fireHyperspatialTriggers`
- L7746 `setTapped`
- L7755 `moveTo`
- L7765 `putEvolutionFree`
- L7812 `evolveTask`
- L7816 `putIntoBattle`
- L7838 `lookAtTop`
- L7994 `awakenLink`
- L8029 `equipEvolveLink`
- L8064 `unlink`
- L8086 `removeOwnSeals`
- L8121 `soulRaid`
- L8154 `withTargets`
- L8328 `abilityTasks`
- L8344 `fireElementEntered`
- L8354 `doublesLeave`
- L8360 `triggerFrom`
- L8426 `addSimultaneousSubject`
- L8438 `untapCreature`
- L8454 `graveWatchers`
- L8458 `awake`
- L8463 `triggerOthers`
- L8471 `whoMatches`
- L8476 `emit`
- L8843 `random`
- L8849 `shuffle`
- L8864 `topOfDeck`
- L8869 `draw`
- L8931 `deckToGrave`
- L8941 `shieldStays`
- L8945 `moveCard`
- L9230 `deckLockedBy`
- L9235 `checkStateBased`
- L9291 `gameOver`
- L9317 `sendUnderToDeckBottom`
- L9332 `avertLossFromHand`
- L9349 `avertLossDestroySelf`
- L9386 `avertLossDestroyOwn`
- L9432 `avertLossUnder`
- L9448 `avertLoss`
- L9492 `name`
- L9500 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:361 · CROSS:363 · HYPERIZE:376 · CANCEL_EFFECT:385 · CONCEDE:395 · MANUAL_MOVE:398 · MANUAL_TAP:409 · MANUAL_DRAW:414 · MANUAL_SHUFFLE:419 · MANUAL_POWER:424 · MANUAL_LOG:429 · NEXT_PHASE:439 · END_TURN:442 · CHARGE_MANA:445 · PLAY_CARD:447 · ATTACK:450 · TAP_ABILITY:452

### runPhase
start:540 · draw:624 · end:634

### exec
phase:1329 · elseMana:1333 · costPick:1343 · turnSwitch:1365 · effect:1369 · denyTriggers:1398 · confirmOptional:1418 · castSpell:1438 · spellToGrave:1539 · enterBattle:1707 · leave:2062 · commandUnseal:2065 · attackSwap:2068 · attackSwapOrder:2071 · pickTrigger:2084 · stepTrigger:2087 · abilityEnd:2112 · kirifudash:2115 · attackEnd:2131 · linkRelease:2174 · hyperize:2192 · blockStep:2213 · attackResolve:2241 · battle:2267 · battleWon:2417 · beforeBreak:2421 · breakShields:2429 · shieldTrigger:2709 · orderShieldTriggers:2712

### execLeave
stay:3261 · flipSource:3263 · foeBreaksShield:3269 · releaseCellToHyper:3273 · tapSelf:3286 · millCheck:3289 · shedUnder:3301 · underToDeckBottom:3316 · gearBack:3326 · awakenSelf:3336 · unflip:3339 · shedTop:3353 · seal:3367 · escape:3376 · selfToMana:3386 · destroySelf:3389 · shieldToGrave:3392 · forbiddenCores:3407 · detachGear:3417 · faceUpShieldDown:3422 · faceUpShieldToGrave:3433 · avertCost:3451 · payCards:3484 · destroyOther:3521

### execEffect
draw:3645 · addManaFromDeck:3678 · addShieldFromDeck:3680 · choose:3688 · nextSummonDiscount:3693 · sealSelf:3697 · drawPerManaCivThenBottom:3700 · drawExtra:3708 · peekTopPlay:3711 · manaThenReveal:3723 · gStrikeUsed:3740 · kingCombine:3743 · gachinkoPlay:3755 · twinSpellsThenEnter:3776 · swapElementMana:3798 · markUsed:3825 · deckTopTo:3830 · revealUntilSameCost:3889 · discardRandom:3911 · discardSwap:3950 · paidSummon:3976 · searchEvolveOntoSource:4000 · revealTopMulticolor:4020 · kingSpellDone:4027 · destroyDuplicates:4031 · seal:4049 · repeatSummonTriggers:4053 · parityLock:4060 · stackTwo:4070 · linkGods:4092 · lockSpellCost:4116 · gachinkoRepeat:4126 · revealDistinctTypes:4153 · markUsed:4174 · lockSpellCiv:4177 · graveAuraByDestroyedCost:4194 · grTopToBottom:4211 · untapFormerUnder:4223 · underRandomToGrave:4227 · discardUnder:4241 · optional:4302 · opponentMay:4312 · sBack:4316 · ifChosen:4327 · repeat:4332 · chooseDest:4361 · revealTopAll:4381 · revealUntil:4408 · revealPairByDiscard:4459 · returnThisSpell:4469 · soulRelease:4472 · winIfLastUnder:4490 · extraTurnPerTop:4498 · moveUnderMany:4505 · revealTopLure:4541 · markCreature:4569 · swapShieldDeckTop:4573 · splitPiles:4600 · raceTopThree:4624 · tuckUnder:4654 · flipAll:4671 · flipChosenPsychic:4681 · lockCostOfChosen:4696 · hyperPerChosenCost:4707 · equipChosenWeapon:4712 · attachGear:4737 · buzzRenda:4767 · upToTimes:4807 · magibomber:4817 · attachSelfToAttacker:4851 · lookAttachAura:4856 · grPerOtherAura:4892 · moveAura:4901 · grPerExcess:4907 · recastSelf:4912 · kirikoSpells:4918 · jojoMax:4958 · magiFight:4966 · auraFromGrave:4972 · blockedFoeDown:4978 · revealUntilDestroySmaller:4983 · tapManaQuake:4994 · revealFoePickBury:5018 · budgetPutFromManaGrave:5033 · revealAllRacePutOne:5057 · holdInHyperspatial:5082 · returnHeld:5087 · equipFromHyper:5095 · chooseRace:5121 · revealSpellsUnderSelf:5139 · castSpellUnderSelf:5151 · sabakiZ:5169 · tamaseedsBecomeCreatures:5175 · zeronLink:5178 · zeronBirth:5187 · zeroFoePower:5201 · civBury:5204 · buryOrdered:5229 · voidChoice:5244 · voidPut:5280 · crossSelf:5293 · mustAttackDestroy:5295 · underShield:5302 · crossToEvent:5320 · recross:5324 · yobinionFor:5339 · evolveOntoSelf:5350 · launcherE:5377 · lockAllBut:5402 · manual:5420 · extraTurn:5432 · skipRestOfTurn:5437 · ownerTopOrBottom:5446 · chooseName:5459 · useOnce:5479 · zoneGate:5484 · dSwitchFlip:5486 · winGame:5492 · breakShields:5496 · selfAction:5499 · turnStatic:5556 · playFree:5584 · cancelAttack:5601 · flipSelf:5608 · destroyTopCard:5631 · splitFate:5646 · castSelfTwin:5677 · castOwnTwin:5682 · atNextTurnStart:5701 · atTurnEnd:5702 · useAbilityOf:5715 · godLink:5753 · godUnlink:5768 · swapGraveMana:5786 · shieldForce:5795 · dynamo:5811 · shieldPlus:5822 · handPlay:5864 · revealTopUse:5900 · ninjaChange:5990 · payMana:6010 · nextUseDiscount:6021 · reorderGr:6024 · peekTopVivid:6037 · auraFromMana:6055 · gatherAuras:6069 · moveAuraToOtherGr:6070 · destroyHostAfterBlock:6090 · revealDistinctRaces:6099 · chooseUntap:6119 · countOlUse:6132 · grSummon:6140 · afterAttack:6151 · unlockHyper:6159 · drawWhenDestroyed:6164 · protectBelowChosen:6168 · ownerChoose:6175 · deckSpellDuel:6187 · stealSpells:6216 · noUntapWhileSource:6238 · pickEachCivFromGrave:6243 · revealMatching:6263 · doubleNextEnterTrigger:6286 · borrowAbilities:6289 · bottomThenEvolveSelf:6297 · skipNextUntap:6307 · shuffleElement:6310 · chooseNumber:6323 · lookAtHand:6333 · tapOrUntap:6338 · millFoeUntilCreature:6356 · civPick:6378 · echoFoeHand:6413 · popcorn:6443 · duelistLink:6468 · foeManaZero:6496 · breakAllButChosen:6499 · markLeaveIfAttacked:6505 · bottomAndRevive:6508 · revealPerHit:6525 · holdTappedBySource:6532 · unblockedDynamoBreak:6535 · revealSpellToCast:6539 · foePicksMyHand:6556 · deckSameNameForChosen:6568 · colorlessExtraBreak:6573 · revealPick:6580 · handUnderCreature:6609 · formerAurasToHand:6623 · grPickSummon:6626 · formerUnderToHand:6645 · foeBuryFaceUp:6648 · loseGame:6667 · putSelfFromHand:6670 · fight:6673 · fightPair:6682 · gachinko:6719 · flipShieldFace:6745 · forceBlock:6751 · conditional:6755 · chooseOne:6760 · lookAtTop:6794 · pickAttackTarget:6797 · redirectAttack:6813 · putSelfOnto:6828 · becomeChosen:6841 · lockAttackUpToChosenCost:6850 · enterFromGrave:6857 · castManaTwins:6860 · mekuraidDone:6896 · powerMod:6902 · grantKeyword:6924 · move:6945 · ownerSacrifice:6947 · bounce:6952 · toHand:6953 · shieldToHand:6954 · graveyardToHand:6955 · toMana:6956 · toGraveyard:6957 · toShield:6958 · toDeckBottom:6959 · toDeckTop:6960 · putIntoBattle:6961 · destroy:6963 · ignoreStayThisTurn:6971 · tap:6974 · untap:6980 · turnFaceDown:6987 · putSelfIntoBattle:6992 · warpSummon:6999 · shuffleDeck:7011 · graveToDeckBottom:7018 · keepOneEachToDeck:7041 · graveyardToDeck:7092 · refreshHandShields:7122 · selfUnder:7153 · underOrShieldPile:7166 · revealTopUseOr:7214 · peekTopUse:7231 · revealTopCard:7266 · playRevealed:7323 · soulRaid:7346 · removeOwnSeals:7348 · equipEvolveLink:7350 · awakenLink:7353 · shieldGamble:7356 · playFromHandFree:7376

### execMove
abyss:7528 · battle:7537 · under:7557 · deckTop:7560 · deckBottom:7572 · shieldTop:7574

### emit
CARD_DRAWN:8482 · CREATURE_SUMMONED:8488 · CREATURE_DESTROYED:8580 · CARD_MOVED:8629 · CREATURE_LEFT:8668 · ATTACK_DECLARED:8680 · CREATURE_TAPPED:8705 · SHIELD_LEFT:8716 · UNDER_LEFT:8731 · CARD_TARGETED:8738 · BLOCKED:8745 · BATTLE_WON:8758 · TURN_STARTED:8773 · TURN_ENDED:8776 · BROKE_SHIELDS:8779 · SHIELD_BROKEN:8786 · SHIELD_ADDED:8791 · CARD_DISCARDED:8797 · CARD_PLAYED:8817 · SPELL_CAST:8826

