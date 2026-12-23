---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/engine.ts（9600行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲームエンジン本体。applyAction(state, action) で新しい状態を返す純粋な入口を持ち、

## トップレベル

- L117 **export** interface `ApplyResult`
- L122 **export** fn `applyAction`
- L126 fn `applyOne`
- L141 **export** class `IllegalAction`
- L143 interface `Response`
- L211 **export** fn `describeTrigger`
- L221 **export** interface `PendingEffectItem`
- L233 **export** fn `pendingEffectList`
- L259 fn `civAssignable`
- L276 fn `bindSubjectFilters`
- L308 fn `bindCondition`
- L315 fn `bindEvent`
- L345 **export** class `Ctx`
- L9595 **export** fn `cancelableSource`

## メソッド

- L358 `handle`
- L473 `manualMoveByRule`
- L513 `manual`
- L521 `nextPhase`
- L528 `enterPhase`
- L534 `runPhase`
- L680 `turnSwitch`
- L737 `chargeMana`
- L750 `auraAttached`
- L760 `playCard`
- L873 `picksOwnShields`
- L879 `playAlt`
- L899 `payAlt`
- L987 `battleBonus`
- L1004 `attack`
- L1038 `respond`
- L1061 `run`
- L1097 `insertFront`
- L1101 `flushTriggers`
- L1122 `faceDownUntapped`
- L1126 `offerHandTriggers`
- L1177 `pickManaToUntap`
- L1193 `gateCandidates`
- L1200 `gateReady`
- L1210 `fireZoneGates`
- L1226 `execZoneGate`
- L1269 `addTrigger`
- L1274 `execPickTrigger`
- L1300 `takeResponse`
- L1307 `holdDiscard`
- L1320 `noteUse`
- L1325 `effectTasks`
- L1330 `exec`
- L2747 `hasShieldTrigger`
- L2753 `execShieldTrigger`
- L2811 `spellTriggerGranted`
- L2818 `chosenCount`
- L2825 `conditionalTrigger`
- L2834 `execAttackSwap`
- L2918 `carryAttackCount`
- L2927 `stackFromBattle`
- L2958 `execCommandUnseal`
- L3015 `finalField`
- L3021 `sealsLocked`
- L3029 `sealCard`
- L3048 `afterSealRemoved`
- L3076 `crossGear`
- L3083 `godLinkHeads`
- L3100 `linkGod`
- L3111 `checkForcedAttack`
- L3117 `gearFromUnder`
- L3134 `godHead`
- L3138 `execLeave`
- L3601 `payCandidates`
- L3656 `execEffect`
- L7483 `useFree`
- L7530 `playFree`
- L7567 `execMove`
- L7706 `popTop`
- L7729 `faceUpShields`
- L7735 `removeFromShield`
- L7753 `placeOnShield`
- L7776 `putUnder`
- L7802 `deckLookReplaced`
- L7809 `underPlaced`
- L7815 `fireHyperspatialTriggers`
- L7830 `setTapped`
- L7839 `moveTo`
- L7849 `putEvolutionFree`
- L7896 `evolveTask`
- L7900 `putIntoBattle`
- L7922 `lookAtTop`
- L8078 `awakenLink`
- L8113 `equipEvolveLink`
- L8148 `unlink`
- L8170 `removeOwnSeals`
- L8205 `soulRaid`
- L8238 `withTargets`
- L8412 `abilityTasks`
- L8428 `fireElementEntered`
- L8438 `doublesLeave`
- L8444 `triggerFrom`
- L8513 `addSimultaneousSubject`
- L8525 `untapCreature`
- L8541 `graveWatchers`
- L8545 `awake`
- L8550 `triggerOthers`
- L8558 `whoMatches`
- L8563 `emit`
- L8931 `random`
- L8937 `shuffle`
- L8952 `topOfDeck`
- L8957 `draw`
- L9019 `deckToGrave`
- L9029 `shieldStays`
- L9033 `moveCard`
- L9319 `deckLockedBy`
- L9324 `checkStateBased`
- L9380 `gameOver`
- L9406 `sendUnderToDeckBottom`
- L9421 `avertLossFromHand`
- L9438 `avertLossDestroySelf`
- L9475 `avertLossDestroyOwn`
- L9521 `avertLossUnder`
- L9537 `avertLoss`
- L9581 `name`
- L9589 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:362 · CROSS:364 · HYPERIZE:377 · CANCEL_EFFECT:386 · CONCEDE:396 · MANUAL_MOVE:399 · MANUAL_TAP:410 · MANUAL_DRAW:415 · MANUAL_SHUFFLE:420 · MANUAL_POWER:425 · MANUAL_LOG:430 · NEXT_PHASE:440 · END_TURN:443 · CHARGE_MANA:446 · PLAY_CARD:448 · ATTACK:451 · TAP_ABILITY:453

### runPhase
start:541 · draw:625 · end:635

### exec
phase:1333 · elseMana:1337 · costPick:1347 · turnSwitch:1369 · effect:1373 · denyTriggers:1402 · confirmOptional:1422 · castSpell:1442 · spellToGrave:1543 · enterBattle:1721 · leave:2076 · commandUnseal:2079 · attackSwap:2082 · attackSwapOrder:2085 · pickTrigger:2098 · stepTrigger:2101 · abilityEnd:2126 · kirifudash:2129 · attackEnd:2145 · linkRelease:2188 · hyperize:2206 · blockStep:2227 · attackResolve:2255 · battle:2282 · battleWon:2432 · beforeBreak:2436 · breakShields:2444 · shieldTrigger:2724 · orderShieldTriggers:2727

### execLeave
stay:3276 · flipSource:3278 · foeBreaksShield:3284 · releaseCellToHyper:3288 · tapSource:3301 · tapSelf:3304 · millCheck:3307 · shedUnder:3319 · underToDeckBottom:3334 · gearBack:3344 · awakenSelf:3354 · unflip:3357 · shedTop:3371 · seal:3385 · escape:3394 · selfToMana:3404 · destroySelf:3407 · shieldToGrave:3410 · forbiddenCores:3425 · detachGear:3435 · faceUpShieldDown:3440 · faceUpShieldToGrave:3451 · avertCost:3469 · payCards:3502 · destroyOther:3539

### execEffect
draw:3663 · addManaFromDeck:3696 · addShieldFromDeck:3698 · choose:3706 · nextSummonDiscount:3711 · sealSelf:3715 · drawPerManaCivThenBottom:3718 · drawExtra:3726 · peekTopPlay:3729 · manaThenReveal:3741 · gStrikeUsed:3758 · kingCombine:3761 · gachinkoPlay:3773 · twinSpellsThenEnter:3794 · swapElementMana:3816 · markUsed:3843 · deckTopTo:3848 · revealUntilSameCost:3907 · discardRandom:3929 · discardSwap:3968 · topTwoAsShield:3994 · fightEach:4009 · payTopCard:4020 · paidSummon:4051 · searchEvolveOntoSource:4075 · revealTopMulticolor:4095 · kingSpellDone:4102 · destroyDuplicates:4106 · seal:4124 · repeatSummonTriggers:4128 · parityLock:4135 · stackTwo:4145 · linkGods:4167 · lockSpellCost:4191 · gachinkoRepeat:4201 · revealDistinctTypes:4228 · markUsed:4249 · lockSpellCiv:4252 · graveAuraByDestroyedCost:4269 · grTopToBottom:4286 · untapFormerUnder:4298 · underRandomToGrave:4302 · discardUnder:4316 · optional:4377 · opponentMay:4387 · sBack:4391 · ifChosen:4402 · repeat:4407 · chooseDest:4436 · revealTopAll:4456 · revealUntil:4483 · revealPairByDiscard:4534 · returnThisSpell:4544 · soulRelease:4547 · winIfLastUnder:4565 · extraTurnPerTop:4573 · moveUnderMany:4580 · revealTopLure:4616 · markCreature:4644 · swapShieldDeckTop:4648 · splitPiles:4675 · raceTopThree:4699 · tuckUnder:4729 · flipAll:4746 · flipChosenPsychic:4756 · lockCostOfChosen:4771 · hyperPerChosenCost:4782 · equipChosenWeapon:4787 · attachGear:4812 · buzzRenda:4842 · upToTimes:4882 · magibomber:4892 · attachSelfToAttacker:4926 · lookAttachAura:4931 · grPerOtherAura:4967 · moveAura:4976 · grPerExcess:4982 · recastSelf:4987 · kirikoSpells:4993 · jojoMax:5033 · magiFight:5041 · auraFromGrave:5047 · blockedFoeDown:5053 · revealUntilDestroySmaller:5058 · tapManaQuake:5069 · revealFoePickBury:5093 · budgetPutFromManaGrave:5108 · revealAllRacePutOne:5132 · holdInHyperspatial:5157 · returnHeld:5162 · equipFromHyper:5170 · chooseRace:5196 · revealSpellsUnderSelf:5214 · castSpellUnderSelf:5226 · sabakiZ:5244 · tamaseedsBecomeCreatures:5250 · zeronLink:5253 · zeronBirth:5262 · zeroFoePower:5276 · civBury:5279 · buryOrdered:5304 · voidChoice:5319 · voidPut:5355 · crossSelf:5368 · mustAttackDestroy:5370 · underShield:5377 · crossToEvent:5395 · recross:5399 · yobinionFor:5414 · evolveOntoSelf:5425 · launcherE:5452 · lockAllBut:5477 · manual:5495 · extraTurn:5507 · skipRestOfTurn:5512 · ownerTopOrBottom:5521 · chooseName:5534 · useOnce:5554 · zoneGate:5559 · dSwitchFlip:5561 · winGame:5567 · breakShields:5571 · selfAction:5574 · turnStatic:5631 · playFree:5659 · cancelAttack:5676 · flipSelf:5683 · destroyTopCard:5706 · splitFate:5721 · castSelfTwin:5752 · castOwnTwin:5757 · atNextTurnStart:5776 · atTurnEnd:5777 · useAbilityOf:5790 · godLink:5835 · godUnlink:5850 · swapGraveMana:5868 · shieldForce:5877 · dynamo:5893 · shieldPlus:5904 · handPlay:5946 · revealTopUse:5982 · ninjaChange:6072 · payMana:6092 · nextUseDiscount:6103 · reorderGr:6106 · peekTopVivid:6119 · auraFromMana:6137 · gatherAuras:6151 · moveAuraToOtherGr:6152 · destroyHostAfterBlock:6172 · revealDistinctRaces:6181 · chooseUntap:6201 · countOlUse:6214 · grSummon:6222 · afterAttack:6233 · unlockHyper:6241 · drawWhenDestroyed:6246 · protectBelowChosen:6250 · ownerChoose:6257 · deckSpellDuel:6269 · stealSpells:6298 · noUntapWhileSource:6320 · pickEachCivFromGrave:6325 · revealMatching:6345 · doubleNextEnterTrigger:6368 · borrowAbilities:6371 · bottomThenEvolveSelf:6379 · skipNextUntap:6389 · shuffleElement:6392 · chooseNumber:6405 · lookAtHand:6415 · tapOrUntap:6420 · millFoeUntilCreature:6438 · civPick:6460 · echoFoeHand:6495 · popcorn:6525 · duelistLink:6550 · foeManaZero:6578 · breakAllButChosen:6581 · markLeaveIfAttacked:6587 · bottomAndRevive:6590 · revealPerHit:6607 · holdTappedBySource:6614 · unblockedDynamoBreak:6617 · revealSpellToCast:6621 · foePicksMyHand:6638 · deckSameNameForChosen:6650 · colorlessExtraBreak:6655 · revealPick:6662 · handUnderCreature:6691 · formerAurasToHand:6705 · grPickSummon:6708 · formerUnderToHand:6727 · foeBuryFaceUp:6730 · loseGame:6749 · putSelfFromHand:6752 · fight:6755 · fightPair:6764 · gachinko:6801 · flipShieldFace:6827 · forceBlock:6833 · conditional:6837 · chooseOne:6842 · lookAtTop:6876 · pickAttackTarget:6879 · redirectAttack:6895 · putSelfOnto:6910 · becomeChosen:6923 · lockAttackUpToChosenCost:6932 · enterFromGrave:6939 · castManaTwins:6942 · mekuraidDone:6978 · powerMod:6984 · grantKeyword:7006 · move:7029 · ownerSacrifice:7031 · bounce:7036 · toHand:7037 · shieldToHand:7038 · graveyardToHand:7039 · toMana:7040 · toGraveyard:7041 · toShield:7042 · toDeckBottom:7043 · toDeckTop:7044 · putIntoBattle:7045 · destroy:7047 · ignoreStayThisTurn:7055 · tap:7058 · untap:7064 · turnFaceDown:7071 · putSelfIntoBattle:7076 · warpSummon:7083 · shuffleDeck:7095 · graveToDeckBottom:7102 · keepOneEachToDeck:7125 · graveyardToDeck:7176 · refreshHandShields:7206 · selfUnder:7237 · underOrShieldPile:7250 · revealTopUseOr:7298 · peekTopUse:7315 · revealTopCard:7350 · playRevealed:7407 · soulRaid:7430 · removeOwnSeals:7432 · equipEvolveLink:7434 · awakenLink:7437 · shieldGamble:7440 · playFromHandFree:7460

### execMove
abyss:7612 · battle:7621 · under:7641 · deckTop:7644 · deckBottom:7656 · shieldTop:7658

### emit
CARD_DRAWN:8569 · CREATURE_SUMMONED:8575 · CREATURE_DESTROYED:8667 · CARD_MOVED:8716 · CREATURE_LEFT:8755 · ATTACK_DECLARED:8767 · CREATURE_TAPPED:8792 · SHIELD_LEFT:8803 · UNDER_LEFT:8818 · CARD_TARGETED:8825 · BLOCKED:8832 · BATTLE_WON:8845 · TURN_STARTED:8861 · TURN_ENDED:8864 · BROKE_SHIELDS:8867 · SHIELD_BROKEN:8874 · SHIELD_ADDED:8879 · CARD_DISCARDED:8885 · CARD_PLAYED:8905 · SPELL_CAST:8914

