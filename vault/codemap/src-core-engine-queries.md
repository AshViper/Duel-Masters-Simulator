---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/queries.ts（2284行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲーム状態を読むだけの関数群（状態を変更しない）。UI・AI・エンジンで共用する。

## トップレベル

- L35 **export** fn `sealForQueries`
- L39 fn `cached`
- L50 fn `civStatics`
- L61 **export** fn `def`
- L121 fn `ownHas`
- L130 fn `turnGrants`
- L140 fn `baseDef`
- L167 fn `creatureIfMet`
- L179 fn `asTamaseed`
- L187 fn `withGodLinks`
- L208 **export** fn `godLinkKinds`
- L215 **export** fn `psychicBackDef`
- L226 fn `asSoul`
- L234 fn `withSouls`
- L254 fn `withSurvivors`
- L270 **export** fn `forbiddenDef`
- L294 **export** fn `isIgnored`
- L304 **export** fn `battleCards`
- L310 **export** fn `battleAndFields`
- L315 **export** fn `castleShields`
- L322 **export** fn `isFortified`
- L326 **export** fn `isCastleDef`
- L331 **export** fn `canSummonFromZone`
- L341 **export** fn `canChargeCard`
- L349 **export** fn `graveManaLocked`
- L355 **export** fn `zoneSummonSource`
- L375 fn `shieldCopyDef`
- L383 fn `hyperDef`
- L400 **export** fn `hyperizeCandidates`
- L418 **export** fn `manaHasAllCivs`
- L431 fn `payCivs`
- L438 fn `hasRace`
- L442 **export** fn `matchFilter`
- L452 **export** fn `matchTwinSpellSide`
- L461 fn `matchFilterImpl`
- L647 **export** fn `canTapAbility`
- L657 **export** fn `tapAbilitySources`
- L665 **export** fn `gearsOn`
- L670 **export** fn `matchFace`
- L696 **export** interface `ActiveStatic`
- L703 **export** fn `activeStatics`
- L707 fn `activeStaticsImpl`
- L730 **export** fn `abilitiesIgnored`
- L740 fn `faceUpShieldsIgnored`
- L744 fn `turnIgnored`
- L758 fn `permanentIgnores`
- L769 **export** fn `spellEffectsIgnored`
- L776 fn `namedIgnored`
- L785 **export** fn `cardLabel`
- L802 **export** fn `shieldTriggerIgnored`
- L819 **export** fn `shieldTriggerLocked`
- L827 fn `ownerMatches`
- L831 fn `appliesToCreature`
- L841 fn `mergeKeywords`
- L860 **export** fn `keywords`
- L864 fn `keywordsImpl`
- L891 **export** fn `withoutAttackLocks`
- L897 **export** fn `ignoresAttackLocks`
- L901 **export** fn `power`
- L907 fn `staticPower`
- L917 fn `powerImpl`
- L943 **export** fn `foeCutCandidates`
- L947 **export** fn `breakerCount`
- L967 fn `justDiving`
- L974 **export** fn `isUntargetable`
- L990 **export** fn `cannotBeAttacked`
- L996 **export** fn `oncePerTurnCostMods`
- L1017 **export** fn `effectiveCost`
- L1025 fn `effectiveCostImpl`
- L1122 fn `civFloor`
- L1127 **export** fn `evolveCount`
- L1132 fn `bestEvolveTotal`
- L1139 **export** fn `tapDiscount`
- L1145 **export** fn `usesHyperEnergy`
- L1157 **export** fn `sasageruCandidates`
- L1169 **export** fn `minimalSacrifice`
- L1184 **export** fn `playLimitReached`
- L1199 **export** fn `isAura`
- L1203 **export** fn `isCrossGear`
- L1208 **export** fn `isGrCard`
- L1213 **export** fn `canCross`
- L1223 **export** fn `openDeckTop`
- L1228 **export** fn `cannotLeaveNow`
- L1239 **export** fn `cannotLose`
- L1249 **export** fn `handProtected`
- L1254 **export** fn `forcedAttackers`
- L1260 **export** const `sharesGraveSpellCiv`
- L1268 **export** fn `entryBlocked`
- L1288 **export** fn `useBlocked`
- L1308 **export** fn `freeCross`
- L1313 **export** fn `crossCost`
- L1326 **export** fn `crossPayment`
- L1336 **export** fn `playRestriction`
- L1385 **export** fn `isSummoningSick`
- L1394 **export** fn `canAttackWith`
- L1398 fn `canAttackWithImpl`
- L1421 **export** fn `attackTargets`
- L1430 fn `attackTargetsImpl`
- L1493 **export** fn `blockersFor`
- L1525 fn `wantsPermanent`
- L1529 **export** fn `targetCandidates`
- L1561 **export** fn `faceUpShieldCards`
- L1565 **export** fn `countQuantity`
- L1605 **export** fn `evalCondition`
- L1873 fn `simpleSpec`
- L1878 **export** fn `multiEvolveSpec`
- L1883 **export** fn `evolveSourceCandidates`
- L1901 fn `slotsMatch`
- L1907 **export** fn `validEvolveSources`
- L1919 **export** fn `defaultEvolveSources`
- L1947 **export** fn `evolutionBases`
- L1969 fn `matchesEvolvesFrom`
- L1978 **export** fn `canBeEvolutionSource`
- L1992 **export** fn `choosePayment`
- L2000 **export** fn `untappedPaySources`
- L2008 **export** fn `manaNumber`
- L2014 **export** fn `payMana`
- L2070 fn `assignCivs`
- L2088 **export** fn `altCost`
- L2099 fn `altCostBase`
- L2126 **export** fn `altPayment`
- L2133 fn `spellUnpayable`
- L2137 **export** fn `altPlaysOf`
- L2154 **export** fn `altUsable`
- L2170 **export** fn `canPlayAlt`
- L2178 **export** fn `fushigiCandidates`
- L2182 **export** fn `canPlay`
- L2186 fn `canPlayImpl`
- L2207 **export** fn `untappedManaCount`
- L2212 **export** fn `resolvingSpells`
- L2219 **export** fn `handCards`
- L2226 **export** fn `zoneList`
- L2230 **export** fn `isIdle`
- L2234 **export** fn `instancesIn`
- L2239 **export** fn `swapOf`
- L2248 **export** fn `attackSwapCandidates`
- L2280 **export** fn `sClassCards`

## switch の case（`ラベル:行`）

### evalCondition
not:1607 · and:1609 · or:1611 · compare:1613 · attackedThisTurn:1620 · linkedWith:1622 · extraTurnNow:1628 · selfIsEvolution:1630 · summonedThisTurn:1636 · otherBrokeThisTurn:1638 · castThisTurn:1640 · turnTally:1642 · chosenDistinctNames:1660 · didNot:1664 · leftBattleThisTurn:1666 · shieldLeftThisTurn:1668 · gravePutThisTurn:1670 · enteredFreeThisTurn:1672 · nthAttackThisTurn:1674 · enteredNamedThisTurn:1676 · firstAttackThisTurn:1678 · crossed:1680 · entry:1684 · godLinked:1693 · shieldForce:1695 · selfPower:1699 · paidWithRace:1704 · hadUnderCost:1706 · godLinkCount:1708 · selfMatches:1710 · attackingPlayer:1712 · shieldAddedThisTurn:1714 · discardedThisTurn:1716 · destroyedThisTurn:1718 · attackingCreature:1720 · abareAttack:1722 · firstOwnDestroyed:1726 · selfAttacking:1728 · civsInBattle:1730 · hostAlsoGear:1742 · otherEquipped:1746 · firstOfName:1748 · gearAttached:1750 · ownPowerLargest:1754 · underHas:1758 · chosenLostBattle:1760 · leftTapped:1762 · manaMoreThanFoe:1764 · soulKinds:1766 · chosenTotalCost:1768 · otherAwokeThisTurn:1770 · goingSecond:1772 · enteredLastOwnTurn:1774 · leftByFoeEffect:1776 · ownFirstTurn:1778 · sameNameCount:1780 · battleWinsThisTurn:1784 · brokeThisAttack:1786 · brokeShieldThisTurn:1788 · selfTapped:1790 · wonBattleThisTurn:1793 · selfEnteredThisTurn:1795 · attackedWithPower:1797 · subjectEnteredFree:1801 · enteredThisTurn:1806 · hasAura:1810 · olCrossed:1814 · underCount:1818 · opponentTurn:1820 · inExtraTurn:1822 · selfUnattackedThisTurn:1824 · firstAttackOnMe:1826 · shieldsBrokenThisTurn:1828 · playedFreeThisTurn:1830 · enteredByRevolution:1834 · usedThisTurn:1836 · chosenMatches:1838 · selfEnteredByAlt:1842 · selfHyper:1845 · selfHasWeapon:1847 · selfFirstTap:1849 · selfAttackCount:1850 · selfSealed:1855 · manaPutThisTurn:1857 · selfUntappedAtStart:1859 · firstTapThisTurn:1861

